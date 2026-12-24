import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

const basename = import.meta.env.BASE_URL;

// Scroll positions are kept by the key of the history entry. The router gives a key to every page
// that's opened through a link. This is for the one that was opened by its address.
if (!window.history.state?.key) {
  window.history.replaceState({ ...window.history.state, key: String(Date.now()) }, "");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
