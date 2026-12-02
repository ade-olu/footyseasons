import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import { readdirSync } from "node:fs";

const FEATURES = readdirSync(new URL("./src/features", import.meta.url), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

// Pages use features and shared code; features use only shared code
function restrictImports(...patterns) {
  return {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: ["../*"],
            message:
              "Import with the @/ alias; ./ is only for a component's own files.",
          },
          ...patterns,
        ],
      },
    ],
  };
}

const NO_PAGES = {
  group: ["@/pages/**"],
  message: "Only App imports pages.",
};

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: restrictImports(),
  },
  ...FEATURES.map((feature) => ({
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: restrictImports(
      {
        group: ["@/features/*/**", `!@/features/${feature}/**`],
        message:
          "Features never import each other; move shared code up to src/.",
      },
      NO_PAGES,
    ),
  })),
  {
    files: ["src/{api,components,data,hooks,types,utils,test}/**/*.{ts,tsx}"],
    rules: restrictImports(
      {
        group: ["@/features/**"],
        message: "Shared code never imports a feature.",
      },
      NO_PAGES,
    ),
  },
]);
