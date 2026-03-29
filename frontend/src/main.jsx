import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./index.css"; // Make sure this points to the file with @tailwind directives
import "./styles.css"; // or './fonts.css' if you created a separate file
import "./i18n/config"; // Initialize i18n

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
