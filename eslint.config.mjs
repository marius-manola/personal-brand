import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    // New in eslint-config-next 16. The flagged effects are deliberate
    // client-only "mounted" guards against hydration mismatches.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    ignores: [
      ".next/**",
      ".next-content-studio-build/**",
      ".open-next/**",
      ".wrangler/**",
      "out/**",
      "build/**",
      "public/**",
      "next-env.d.ts",
      ".content-studio/**",
      "app/content-studio/**",
      "app/api/content-studio/**",
      "lib/content-studio/**",
    ],
  },
];

export default eslintConfig;
