# AG Grid + Webpack 5 + TypeScript

A minimal AG Grid Enterprise app showing a grid of cars with the Columns and Filters side bar, row grouping, pivoting, set filters, range and row selection, and a status bar.

## Requirements

Node.js 22.15 or later.

## Run

```bash
npm install
npm start
```

Then open http://localhost:8080/

Build for production with `npm run build`; the output goes to `dist`.

## License key

Replace the placeholder license key in `src/SimpleGrid.ts` with your own. Without one the grid works but logs a license warning in the console.

## Modules

`AllEnterpriseModule` is registered for convenience so every Community and Enterprise feature works. For smaller production bundles register only the modules you use: https://www.ag-grid.com/javascript-data-grid/modules/

In development, `enableDevValidations()` adds detailed console diagnostics for grid options and column definitions. It is guarded by the dev-mode flag so it is not part of production builds.
