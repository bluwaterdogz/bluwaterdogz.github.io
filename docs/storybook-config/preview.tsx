import { useEffect, type ReactNode } from "react";
import type { Preview } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import "@styles/theme.scss";
import "@styles/styles.scss";
import "font-awesome/css/font-awesome.min.css";

// eslint-disable-next-line react-refresh/only-export-components -- Storybook keeps its decorator beside preview configuration.
const Theme = ({ theme, children }: { theme: string; children: ReactNode }) => {
  useEffect(() => {
    document.documentElement.classList.remove("theme-light", "theme-dark");
    document.documentElement.classList.add(`theme-${theme}`);
  }, [theme]);
  return <MemoryRouter>{children}</MemoryRouter>;
};
const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Theme",
      toolbar: { icon: "paintbrush", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [(Story, context) => <Theme theme={context.globals.theme}><Story /></Theme>],
};
export default preview;
