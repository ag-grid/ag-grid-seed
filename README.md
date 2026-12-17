# Quickstart seed projects for getting up and running with AG Grid

* Navigate to the  Build Tool / CLI you're interested in:
* `npm install`
* Development Build: `npm start` or `npm run dev`
* Production Build: `npm run build`

| Build Tool / CLI       | License Type                                                   | Path                                                                                                     |
|------------------------|----------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|
| Angular CLI            | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/angular-cli)                |
| Nuxt / Vue3            | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/nuxt-vue3)                  |
| Vite / React           | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/vite-react)                 |
| Vite / TypeScript      | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/vite-typescript)            |
| Vite / Vue 3           | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/vite-vue3)                  |
| Webpack 5 / JavaScript | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/webpack5-javascript)        |
| Webpack 5 / TypeScript | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/webpack5-typescript)        |
| Next.js                | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/create-next-app)            |
| JavaScript / UMD       | [AG Grid Enterprise](https://www.ag-grid.com/license-pricing/) | [link](https://github.com/ag-grid/ag-grid-seed/tree/main/enterprise/packages/javascript-umd)             |

## Validating the seeds

`scripts/validate-seeds.mjs` copies each seed to a temp folder, runs `npm install` and `npm run build`, then opens the dev server and the production build in a headless browser to check the grid renders with no console errors.

```
cd scripts
npm install
npx playwright install chromium   # or set PW_CHANNEL=chrome to use an installed Chrome
node validate-seeds.mjs           # every seed, or name seeds: node validate-seeds.mjs vite-react
```

It runs in CI on pull requests and pushes to `main` (`.github/workflows/validate-seeds.yml`). When adding a seed, add it to `SEEDS` in the script and to the workflow matrix.
