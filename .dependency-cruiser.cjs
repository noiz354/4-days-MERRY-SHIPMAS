// @ts-check
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      comment: "Circular dependencies slow down TypeScript typechecking and break modular boundaries.",
      severity: "error",
      from: {},
      to: {
        circular: true,
        viaOnly: { dependencyTypesNot: ["type-only"] },
      },
    },
    {
      name: "lib-must-not-import-ui-or-app",
      comment: "Domain/API modules in lib/ must stay UI-agnostic and never import from components/ or app/.",
      severity: "error",
      from: { path: "^lib/" },
      to: { path: "^(components|app)/" },
    },
    {
      name: "no-direct-adopt-imports",
      comment: "Copy/adapt code into components/ or lib/ instead of importing directly from adopt/.",
      severity: "error",
      from: { path: "^(app|components|lib)/" },
      to: { path: "^adopt/" },
    },
    {
      name: "components-must-not-import-app-routes",
      comment: "Components should not depend back on Next.js app/ route files.",
      severity: "error",
      from: { path: "^components/" },
      to: { path: "^app/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "^(node_modules|adopt|\\.next|mock)/" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      extensions: [".ts", ".tsx", ".js", ".jsx", ".json"],
    },
  },
};
