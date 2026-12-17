# AG Grid + Nuxt

A minimal AG Grid Enterprise app showing a grid of cars with the Columns and Filters side bar, row grouping, pivoting, set filters, range and row selection, and a status bar.

## Requirements

Node.js 22.22.3 or later (Nuxt 4 requirement: `^22.22.3 || ^24.15.0 || >=26`).

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:3000/

Build for production with `npm run build`; the output goes to `.output`.

Preview the production build with `npm run preview`.

## License key

Replace the placeholder license key in `app/app.vue` with your own. Without one the grid works but logs a license warning in the console.

## Modules

`AllEnterpriseModule` is registered for convenience so every Community and Enterprise feature works. For smaller production bundles register only the modules you use: https://www.ag-grid.com/vue-data-grid/modules/

In development, `enableDevValidations()` adds detailed console diagnostics for grid options and column definitions. It is guarded by the dev-mode flag so it is not part of production builds.
