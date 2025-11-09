import { defineConfig, globalIgnores } from "eslint/config";

import vue from "eslint-plugin-vue";
import tslint from "typescript-eslint";

export default defineConfig([
  {
    plugins: {
      vue: vue,
      "@typescript-eslint": tslint,
    },
    rules: {
      "vue/attributes-order": "error",
      "no-console": "error",
      "vue/multi-word-component-names": "off",
      "vue/no-multiple-template-root": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "vue/no-dupe-keys": "warn",
    },
  },
  globalIgnores([
    "node_modules",
    "/cypress/videos/",
    "/cypress/screenshots/",
    "coverage/",
    "docs/",
  ]),
]);
