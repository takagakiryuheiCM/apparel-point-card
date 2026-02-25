import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import VConsole from "vconsole";
import { App } from "./App";
import { startMockServer } from "./testing-utils/mock";
import { config } from "@/config";
import "./index.css";

const main = async () => {
  if (config.stageName !== "PRD" && config.stageName !== "TEST") {
    new VConsole();
  }

  if (config.mockedApi && !config.playwrightTest) {
    // API通信をモックする
    await startMockServer();
  }

  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </React.StrictMode>,
  );
};

void main();
