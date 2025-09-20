import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
  resolvePluginsRelativeTo: __dirname,
  recommendedConfig: eslint.configs.recommended,
});

export default tseslint.config(
  ...compat.extends("next/core-web-vitals"),
  // AÑADIMOS ESTA SECCIÓN PARA LAS REGLAS
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  }
);
