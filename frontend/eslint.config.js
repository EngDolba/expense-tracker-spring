import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

/** The app's modules, each a folder under src/modules. */
const moduleNames = ["finance", "fitness"];
const registryMessage = "Only the shell, the pages and the router read the module registry.";
const registry = [
  { name: "@/modules", message: registryMessage },
  { name: "@/modules/index", message: registryMessage },
];

export default tseslint.config(
  { ignores: ["dist", "node_modules"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  // A module may use the shared code but never another module.
  ...moduleNames.map((name) => ({
    files: [`src/modules/${name}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: registry,
          patterns: [
            {
              group: moduleNames.filter((other) => other !== name).map((other) => `@/modules/${other}/*`),
              message: "Modules never import each other. Move what both need into src/components or src/lib.",
            },
          ],
        },
      ],
    },
  })),
  // The shell and the pages reach modules only through the registry.
  {
    files: ["src/components/layout/**/*.{ts,tsx}", "src/pages/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["@/modules/*"], message: "Use the registry (@/modules), not a module's files." }],
        },
      ],
    },
  },
  // UI primitives and the shared library know nothing of modules.
  {
    files: ["src/components/ui/**/*.{ts,tsx}", "src/components/auth/**/*.{ts,tsx}", "src/lib/**/*.{ts,tsx}", "src/app-module.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: registry,
          patterns: [{ group: ["@/modules/*"], message: "Shared code must not depend on a module." }],
        },
      ],
    },
  },
);
