import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, mode }) => {
  // Server functions read process.env: expose .env to them during local development.
  // In production the host provides these variables. Nothing here reaches the browser.
  if (command === "serve") {
    for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
      process.env[key] ??= value;
    }
  }

  return {
    server: { port: 8080 },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
      dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
    },
    plugins: [
      tailwindcss(),
      tanstackStart({
        // src/server.ts wraps the default entry with the SSR error page.
        server: { entry: "server" },
        importProtection: { behavior: "error" },
      }),
      // Builds a Node server by default; set NITRO_PRESET to target another host.
      command === "build" && nitro(),
      viteReact(),
    ],
  };
});
