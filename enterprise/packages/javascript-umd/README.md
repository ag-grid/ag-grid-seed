# AG Grid + JavaScript (UMD script tag)

A minimal AG Grid Enterprise app showing a grid of cars with the Columns and Filters side bar, row grouping, pivoting, set filters, range and row selection, and a status bar.

## Run

```bash
npm install
```

Then open `index.html` in a browser. The grid is loaded from `node_modules/ag-grid-enterprise/dist/ag-grid-enterprise.js` with a script tag, so there is no build step.

## License key

Replace the placeholder license key in `index.html` with your own. Without one the grid works but logs a license warning in the console.

## Modules

The UMD bundle already includes every Community and Enterprise module. To reduce bundle size, use an ES module build and register only the modules you need: https://www.ag-grid.com/javascript-data-grid/modules/
