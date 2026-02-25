import type { Preview } from "@storybook/react";
import { INITIAL_VIEWPORTS } from "@storybook/addon-viewport";
import "../src/index.css";
import { HelmetProvider } from "react-helmet-async";
import React from "react";
import { initialize, mswLoader } from "msw-storybook-addon";
import { baseHandlers } from "../src/testing-utils/handlers";
import { BrowserRouter } from "react-router-dom";

initialize(undefined, baseHandlers);

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    layout: "fullscreen",
    viewport: {
      viewports: INITIAL_VIEWPORTS,
      defaultViewport: "iphone12",
    },
  },
  loaders: [mswLoader],
  decorators: [
    (Story) => (
      <BrowserRouter>
        <HelmetProvider>
          <Story />
        </HelmetProvider>
      </BrowserRouter>
    ),
  ],
};

export default preview;
