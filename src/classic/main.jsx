import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// The previous, lighter version of the portfolio, kept at /classic/ for anyone
// who would rather scroll a normal page than fly through the 3D world.
createRoot(document.getElementById("root")).render(<App />);
