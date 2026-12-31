import { createRoot } from "react-dom/client";
import InteractiveNotationLab from "./page";

const root = document.getElementById("root");
if (!root) throw new Error("Missing editor root");
createRoot(root).render(<InteractiveNotationLab />);
