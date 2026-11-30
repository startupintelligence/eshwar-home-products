import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {after,before,test} from "node:test";
import {assertFails,assertSucceeds,initializeTestEnvironment} from "@firebase/rules-unit-testing";
import {collection,deleteDoc,doc,getDoc,getDocs,query,serverTimestamp,setDoc,Timestamp,updateDoc,where,writeBatch} from "firebase/firestore";
const projectId="demo-eshwar-home-products";let testEnv;
function productData(id,status="published"){return{id,name:"Published rice",categoryId:"grains",description:"Traditional rice for everyday cooking.",available:true,status,updatedAt:serverTimestamp()};}
before(async()=>{const rulesPath=fileURLToPath(new URL("../firestore.rules",import.meta.url));testEnv=await initializeTestEnvironment({projectId,firestore:{rules:readFileSync(rulesPath,"utf8")}});await testEnv.withSecurityRulesDisabled(async context=>{const db=context.firestore();await setDoc(doc(db,"admin_users","editor-1"),{active:true,role:"products-contact"});await setDoc(doc(db,"admin_users","inactive-1"),{active:false,role:"products-contact"});await setDoc(doc(db,"products","published-1"),productData("published-1"));await setDoc(doc(db,"product_drafts","draft-1"),productData("draft-1","draft"));});});
after(async()=>{await testEnv?.cleanup();});
test("public visitors can read published products but not drafts",async()=>{const db=testEnv.unauthenticatedContext().firestore();await assertSucceeds(getDoc(doc(db,"products","published-1")));await assertFails(getDoc(doc(db,"product_drafts","draft-1")));});
test("public visitors can query only published products",async()=>{const db=testEnv.unauthenticatedContext().firestore();const result=await assertSucceeds(getDocs(query(collection(db,"products"),where("status","==","published"))));if(result.size!==1||result.docs[0]?.id!=="published-1")throw new Error("Unexpected public product set.");});
test("public visitors cannot list the mixed products collection",async()=>{await assertFails(getDocs(collection(testEnv.unauthenticatedContext().firestore(),"products")));});
test("an editor must atomically publish a matching draft",async()=>{const db=testEnv.authenticatedContext("editor-1").firestore();const publishedRef=doc(db,"products","published-1");const draftRef=doc(db,"product_drafts","published-1");await assertFails(updateDoc(publishedRef,{name:"Direct update bypass"}));await assertSucceeds(setDoc(draftRef,{...productData("published-1","draft"),name:"Updated rice"}));const batch=writeBatch(db);batch.set(publishedRef,{...productData("published-1"),name:"Updated rice"});batch.delete(draftRef);batch.set(doc(collection(db,"change_history")),{actorUid:"editor-1",action:"publish",entityType:"product",entityId:"published-1",summary:"Published Updated rice",createdAt:serverTimestamp()});await assertSucceeds(batch.commit());});
test("product writes reject unknown fields and invalid values",async()=>{const db=testEnv.authenticatedContext("editor-1").firestore();const ref=doc(db,"product_drafts","valid-new");await assertSucceeds(setDoc(ref,productData("valid-new","draft")));const batch=writeBatch(db);batch.set(doc(db,"products","valid-new"),productData("valid-new"));batch.delete(ref);await assertSucceeds(batch.commit());await assertFails(setDoc(doc(db,"product_drafts","extra-field"),{...productData("extra-field","draft"),administrator:true}));await assertFails(setDoc(doc(db,"product_drafts","bad-category"),{...productData("bad-category","draft"),categoryId:"not-a-store-category"}));await assertFails(setDoc(doc(db,"product_drafts","negative-price"),{...productData("negative-price","draft"),price:-1}));await assertFails(setDoc(doc(db,"product_drafts","wrong-id"),productData("different-id","draft")));});
test("draft writes require the draft status and the same product schema",async()=>{const db=testEnv.authenticatedContext("editor-1").firestore();await assertSucceeds(setDoc(doc(db,"product_drafts","valid-draft"),productData("valid-draft","draft")));await assertFails(setDoc(doc(db,"product_drafts","published-as-draft"),productData("published-as-draft")));await assertFails(setDoc(doc(db,"product_drafts","invalid-draft"),{...productData("invalid-draft","draft"),unexpected:"not allowed"}));});
test("ordinary and inactive accounts cannot write products",async()=>{const ordinary=testEnv.authenticatedContext("ordinary-1").firestore();const inactive=testEnv.authenticatedContext("inactive-1").firestore();await assertFails(setDoc(doc(ordinary,"products","blocked-1"),productData("blocked-1")));await assertFails(setDoc(doc(inactive,"products","blocked-2"),productData("blocked-2")));});
test("audit entries require the signed-in actor and server timestamp",async()=>{const db=testEnv.authenticatedContext("editor-1").firestore();await assertSucceeds(setDoc(doc(db,"change_history","valid-1"),{actorUid:"editor-1",action:"publish",entityType:"product",entityId:"published-1",summary:"Published a product",createdAt:serverTimestamp()}));await assertFails(setDoc(doc(db,"change_history","spoofed-1"),{actorUid:"someone-else",action:"publish",entityType:"product",entityId:"published-1",summary:"Spoofed actor",createdAt:serverTimestamp()}));});
test("audit history is immutable after creation",async()=>{const db=testEnv.authenticatedContext("editor-1").firestore();const entry=doc(db,"change_history","immutable-1");await assertSucceeds(setDoc(entry,{actorUid:"editor-1",action:"update",entityType:"product",entityId:"published-1",summary:"Updated a product",createdAt:serverTimestamp()}));await assertFails(updateDoc(entry,{summary:"Changed"}));await assertFails(deleteDoc(entry));});
test("client editors cannot delete published products but can delete drafts",async()=>{const db=testEnv.authenticatedContext("editor-1").firestore();const draft=doc(db,"product_drafts","draft-1");if(!(await getDoc(draft)).exists())throw new Error("Draft fixture missing.");await assertFails(deleteDoc(doc(db,"products","published-1")));await assertSucceeds(deleteDoc(draft));});
function anonymousDb(uid){return testEnv.authenticatedContext(uid,{firebase:{sign_in_provider:"anonymous"}}).firestore();}
test("anonymous visitors can submit pending reviews and cannot read them before approval",async()=>{const db=anonymousDb("guest-review-1");const batch=writeBatch(db);batch.set(doc(db,"public_submission_limits","guest-review-1"),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"review-pending-1"});batch.set(doc(db,"customer_reviews","review-pending-1"),{customerName:"Test Customer",rating:5,reviewText:"The team helped me find the rice I needed.",status:"pending",createdAt:serverTimestamp()});await assertSucceeds(batch.commit());await assertFails(getDoc(doc(db,"customer_reviews","review-pending-1")));});
test("anonymous visitors can submit pending comments but cannot approve them",async()=>{const db=anonymousDb("guest-comment-1");const batch=writeBatch(db);batch.set(doc(db,"public_submission_limits","guest-comment-1"),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_comments",lastDocId:"comment-pending-1"});batch.set(doc(db,"customer_comments","comment-pending-1"),{customerName:"Test Customer",commentText:"Please add more traditional rice varieties.",status:"pending",createdAt:serverTimestamp()});await assertSucceeds(batch.commit());await assertFails(updateDoc(doc(db,"customer_comments","comment-pending-1"),{status:"approved",updatedAt:serverTimestamp()}));});
test("submissions without a throttle record or with an invalid rating are rejected",async()=>{const db=anonymousDb("guest-invalid-1");const noThrottle=writeBatch(db);noThrottle.set(doc(db,"customer_reviews","no-throttle"),{customerName:"Test Customer",rating:4,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});await assertFails(noThrottle.commit());const invalid=writeBatch(db);invalid.set(doc(db,"public_submission_limits","guest-invalid-1"),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"bad-rating"});invalid.set(doc(db,"customer_reviews","bad-rating"),{customerName:"Test Customer",rating:8,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});await assertFails(invalid.commit());});
test("only an active products-contact editor can approve a pending review",async()=>{const db=anonymousDb("guest-review-2");const batch=writeBatch(db);batch.set(doc(db,"public_submission_limits","guest-review-2"),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"review-to-approve"});batch.set(doc(db,"customer_reviews","review-to-approve"),{customerName:"Test Customer",rating:4,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});await assertSucceeds(batch.commit());const ordinary=testEnv.authenticatedContext("ordinary-2").firestore();await assertFails(updateDoc(doc(ordinary,"customer_reviews","review-to-approve"),{status:"approved",updatedAt:serverTimestamp()}));const editor=testEnv.authenticatedContext("editor-1").firestore();await assertSucceeds(updateDoc(doc(editor,"customer_reviews","review-to-approve"),{status:"approved",updatedAt:serverTimestamp()}));await assertSucceeds(getDoc(doc(testEnv.unauthenticatedContext().firestore(),"customer_reviews","review-to-approve")));});

test("signed-in non-anonymous customers can submit pending feedback",async()=>{
 const uid="signed-customer-1";const db=testEnv.authenticatedContext(uid).firestore();const batch=writeBatch(db);
 batch.set(doc(db,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"signed-review-1"});
 batch.set(doc(db,"customer_reviews","signed-review-1"),{customerName:"Signed Customer",rating:5,reviewText:"A helpful and positive store experience.",status:"pending",createdAt:serverTimestamp()});
 await assertSucceeds(batch.commit());
});
test("a throttle record cannot authorize a different feedback document",async()=>{
 const uid="mismatched-limit-1";const db=anonymousDb(uid);const batch=writeBatch(db);
 batch.set(doc(db,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"review-a"});
 batch.set(doc(db,"customer_reviews","review-b"),{customerName:"Test Customer",rating:5,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});
 await assertFails(batch.commit());
});
test("one throttle record cannot authorize two feedback writes in one batch",async()=>{
 const uid="batch-two-reviews-1";const db=anonymousDb(uid);const batch=writeBatch(db);
 batch.set(doc(db,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"batch-review-a"});
 for(const id of ["batch-review-a","batch-review-b"])batch.set(doc(db,"customer_reviews",id),{customerName:"Test Customer",rating:5,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});
 await assertFails(batch.commit());
});
test("one throttle record cannot authorize a review and comment in one batch",async()=>{
 const uid="batch-cross-kind-1";const db=anonymousDb(uid);const batch=writeBatch(db);
 batch.set(doc(db,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"batch-cross-review"});
 batch.set(doc(db,"customer_reviews","batch-cross-review"),{customerName:"Test Customer",rating:5,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});
 batch.set(doc(db,"customer_comments","batch-cross-comment"),{customerName:"Test Customer",commentText:"A valid customer comment.",status:"pending",createdAt:serverTimestamp()});
 await assertFails(batch.commit());
});
test("a submission inside the 60-second window is rejected",async()=>{
 const uid="rate-limit-repeat-1";const db=anonymousDb(uid);const first=writeBatch(db);
 first.set(doc(db,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_comments",lastDocId:"rate-first"});
 first.set(doc(db,"customer_comments","rate-first"),{customerName:"Test Customer",commentText:"A valid customer comment.",status:"pending",createdAt:serverTimestamp()});
 await assertSucceeds(first.commit());
 const second=writeBatch(db);
 second.update(doc(db,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_comments",lastDocId:"rate-second"});
 second.set(doc(db,"customer_comments","rate-second"),{customerName:"Test Customer",commentText:"Another valid customer comment.",status:"pending",createdAt:serverTimestamp()});
 await assertFails(second.commit());
});
test("signed-in users cannot read pending feedback or change customer-submitted fields",async()=>{
 const uid="pending-private-1";const guest=anonymousDb(uid);const first=writeBatch(guest);
 first.set(doc(guest,"public_submission_limits",uid),{lastSubmittedAt:serverTimestamp(),lastCollection:"customer_reviews",lastDocId:"private-review"});
 first.set(doc(guest,"customer_reviews","private-review"),{customerName:"Test Customer",rating:5,reviewText:"A sufficiently long review message.",status:"pending",createdAt:serverTimestamp()});
 await assertSucceeds(first.commit());
 const ordinary=testEnv.authenticatedContext("ordinary-reader-1").firestore();await assertFails(getDoc(doc(ordinary,"customer_reviews","private-review")));
 const editor=testEnv.authenticatedContext("editor-1").firestore();await assertFails(updateDoc(doc(editor,"customer_reviews","private-review"),{customerName:"Changed Name",status:"approved",updatedAt:serverTimestamp()}));
});


test("a submission succeeds after the 60-second window has expired", async () => {
  const uid = "rate-limit-expired-1";
  const db = anonymousDb(uid);
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "public_submission_limits", uid), {
      lastSubmittedAt: Timestamp.fromMillis(Date.now() - 120_000),
      lastCollection: "customer_comments",
      lastDocId: "previous-comment",
    });
  });
  const batch = writeBatch(db);
  batch.update(doc(db, "public_submission_limits", uid), {
    lastSubmittedAt: serverTimestamp(),
    lastCollection: "customer_comments",
    lastDocId: "after-window-comment",
  });
  batch.set(doc(db, "customer_comments", "after-window-comment"), {
    customerName: "Test Customer",
    commentText: "A new comment after the waiting period.",
    status: "pending",
    createdAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
});

test("only an active products-contact editor can reject and delete feedback", async () => {
  const uid = "moderation-boundary-1";
  const guest = anonymousDb(uid);
  const submission = writeBatch(guest);
  submission.set(doc(guest, "public_submission_limits", uid), {
    lastSubmittedAt: serverTimestamp(),
    lastCollection: "customer_comments",
    lastDocId: "moderation-comment",
  });
  submission.set(doc(guest, "customer_comments", "moderation-comment"), {
    customerName: "Test Customer",
    commentText: "Please add another traditional variety.",
    status: "pending",
    createdAt: serverTimestamp(),
  });
  await assertSucceeds(submission.commit());

  const inactive = testEnv.authenticatedContext("inactive-1").firestore();
  await assertFails(updateDoc(doc(inactive, "customer_comments", "moderation-comment"), {
    status: "rejected", updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(doc(inactive, "customer_comments", "moderation-comment")));

  const editor = testEnv.authenticatedContext("editor-1").firestore();
  await assertSucceeds(updateDoc(doc(editor, "customer_comments", "moderation-comment"), {
    status: "rejected", updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(doc(editor, "customer_comments", "moderation-comment")));
});

test("rejected feedback remains private to the public", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "customer_reviews", "rejected-private"), {
      customerName: "Test Customer", rating: 2,
      reviewText: "A review that was rejected by the store.",
      status: "rejected", createdAt: Timestamp.fromMillis(Date.now() - 10_000),
    });
  });
  const publicDb = testEnv.unauthenticatedContext().firestore();
  const signedInDb = testEnv.authenticatedContext("ordinary-rejected-reader").firestore();
  await assertFails(getDoc(doc(publicDb, "customer_reviews", "rejected-private")));
  await assertFails(getDoc(doc(signedInDb, "customer_reviews", "rejected-private")));
  const editor = testEnv.authenticatedContext("editor-1").firestore();
  await assertSucceeds(getDoc(doc(editor, "customer_reviews", "rejected-private")));
});

test("the feedback service never signs out an existing user", async () => {
  const source = readFileSync(fileURLToPath(new URL("../src/services/firebase/profile-feedback.ts", import.meta.url)), "utf8");
  if (/\bsignOut\s*\(/.test(source)) {
    throw new Error("The feedback submission service must never sign out an existing user.");
  }
});
