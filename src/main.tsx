
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./i18n/config"; // i18n initialization
import "./index.css";
import "./styles/design-system.css"; // Unified Design System
import "./styles/soviet-theme.css"; // Soviet Cyberpunk Theme

createRoot(document.getElementById("root")!).render(<App />);
  