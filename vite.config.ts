import { defineConfig } from "vite";
import tsconfig from "./tsconfig.app.json";
import react from "@vitejs/plugin-react";
import { reactClickToComponent } from "vite-plugin-react-click-to-component";

// https://vite.dev/config/

export default defineConfig(({ command }) => ({
  resolve: {
    alias: Object.entries(tsconfig.compilerOptions.paths)
      .filter(([alias]) => alias === "@/*" || !alias.endsWith("/*"))
      .map(([alias, [target]]) => ({
        find: alias.replace(/\/\*$/, ""),
        replacement: decodeURIComponent(new URL(target.replace(/\/\*$/, ""), import.meta.url).pathname),
      })),
  },
  css: {
    devSourcemap: true,
  },
  plugins: [
    react({
      babel: {
        plugins:
          command === "serve"
            ? [
                [
                  "@locator/babel-jsx/dist",
                  {
                    env: "development",
                  },
                ],
              ]
            : [],
      },
    }),
    reactClickToComponent(),
  ],
  build: {
    outDir: "docs",
    emptyOutDir: true,
  },
}));
