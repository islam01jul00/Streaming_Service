import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

/**
 * Signed-in pages are a separate download that only starts once the main file
 * has run. For someone with a session, start both together.
 */
const preloadOwnerPages = () => {
  let base;
  return {
    name: "preload-owner-pages",
    apply: "build",
    configResolved: (config) => {
      base = config.base;
    },
    transformIndexHtml: {
      order: "post",
      handler: (_, { bundle }) => {
        const chunk = Object.values(bundle).find(({ facadeModuleId }) =>
          facadeModuleId?.endsWith("/src/pages/owner.js"),
        );
        if (!chunk) throw new Error("The signed-in pages have no own file");
        const href = JSON.stringify(base + chunk.fileName);
        return [
          {
            tag: "script",
            injectTo: "head",
            children: `try{if(localStorage.getItem("token")&&!location.pathname.startsWith("/share/"))document.head.append(Object.assign(document.createElement("link"),{rel:"modulepreload",href:${href}}))}catch{}`,
          },
        ];
      },
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadOwnerPages()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
