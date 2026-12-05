import { defineConfig } from "astro/config";
import react from "@astrojs/react";

const isVercel = process.env.VERCEL === "1";
const isGitHubPages = process.env.GITHUB_ACTIONS === "true";

const site = isVercel
  ? "https://eshwar-home-products.vercel.app"
  : "https://startupintelligence.github.io";

const base = isVercel ? "/" : isGitHubPages ? "/eshwar-home-products" : "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  output: "static",
  build: {
    inlineStylesheets: "always",
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  integrations: [react()],
  vite: {
    envPrefix: ["PUBLIC_", "VITE_"],
    resolve: {
      dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom/client",
        "@astrojs/react/client.js",
        "firebase/app",
        "firebase/auth",
        "firebase/firestore",
        "@vis.gl/react-google-maps",
      ],
    },
  },
});
