import { defineConfig } from "tsup";

// Preserve the existing entry graph and its generated output byte-for-byte.
export default defineConfig({
  entry: { "eval-bar": "src/eval-bar.tsx" },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: false,
  splitting: false,
  target: "es2022",
  treeshake: true,
  minify: false,
  external: ["react", "react-dom"],
});
