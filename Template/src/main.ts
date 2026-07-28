import "./style.css";
import { App } from "./app";

// Vite charge ce fichier en premier. L'application est montée dans la balise #app.
const root = document.querySelector<HTMLDivElement>("#app");

if (root === null) {
  throw new Error("La balise #app est introuvable.");
}

new App(root).start();
