import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../catalogue.local/**/*.stories.tsx"],
  staticDirs: ["../../public"],
  addons: ["@storybook/addon-essentials"],
  framework: { name: "@storybook/react-vite", options: { builder: { viteConfigPath: "vite.config.ts" } } },
};
export default config;
