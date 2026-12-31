import { defineConfig } from "tsup";

// Separate from the board and evaluation entry graphs; no React in the pure controller.
export default defineConfig({
  entry: {
    notation: "src/notation.tsx",
    "notation-controller": "src/notation-controller.ts",
    "notation-editor": "src/notation-editor.tsx",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: false,
  splitting: false,
  target: "es2022",
  treeshake: false,
  minify: false,
  external: ["react", "react-dom"],
});
