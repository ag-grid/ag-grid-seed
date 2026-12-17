# AG Grid + Angular CLI

A minimal AG Grid Enterprise app showing a grid of cars with the Columns and Filters side bar, row grouping, pivoting, set filters, range and row selection, and a status bar.

## Requirements

Node.js 22.22.3 or later (Angular 22 requirement: `^22.22.3 || ^24.15.0 || >=26`).

## Run

```bash
npm install
npm start
```

Then open http://localhost:4200/

Build for production with `npm run build`; the output goes to `dist/angular-cli`.

Run the unit tests with `npm test` (Vitest).

## License key

Replace the placeholder license key in `src/app/app.component.ts` with your own. Without one the grid works but logs a license warning in the console.

## Modules

`AllEnterpriseModule` is registered for convenience so every Community and Enterprise feature works. For smaller production bundles register only the modules you use: https://www.ag-grid.com/angular-data-grid/modules/

In development, `enableDevValidations()` adds detailed console diagnostics for grid options and column definitions. It is guarded by the dev-mode flag so it is not part of production builds.
