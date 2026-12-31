// Offline qualification lab; not an application or a published library entry.
import { createRoot } from "react-dom/client";
import NotationLab from "./page";

const root = document.getElementById("root");
if (!root) throw new Error("Missing preview root");
createRoot(root).render(<NotationLab />);
