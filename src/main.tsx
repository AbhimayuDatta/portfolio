import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { applyPalette } from "./lib/palette";
import "./styles/legacy-demos.css";
import "./styles/global.css";

applyPalette();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
