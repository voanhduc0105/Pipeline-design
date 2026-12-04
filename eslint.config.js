export default [
  {
    files: ["src/**/*.js"],
    languageOptions: {
      sourceType: "module",
      globals: { test: "readonly", expect: "readonly" },
    },
    rules: {},
  },
];