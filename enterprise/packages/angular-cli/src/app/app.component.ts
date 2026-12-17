import { Component, isDevMode } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ColDef,
  enableDevValidations,
  ModuleRegistry,
  RowSelectionOptions,
  StatusBar,
} from 'ag-grid-community';
import { AllEnterpriseModule, LicenseManager } from 'ag-grid-enterprise';

// All Community and Enterprise modules are registered for convenience; for smaller bundles
// register only the ones you use: https://www.ag-grid.com/angular-data-grid/modules/
ModuleRegistry.registerModules([AllEnterpriseModule]);
LicenseManager.setLicenseKey('<your license key>');

// Extra console diagnostics for grid options and column definitions. Development only,
// so production builds stay small.
if (isDevMode()) {
  enableDevValidations();
}

interface ICar {
  make: string;
  model: string;
  type: string;
  fuel: string;
  year: number;
  price: number;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

@Component({
  selector: 'app-root',
  imports: [AgGridAngular],
  template: /* html */ `
    <ag-grid-angular
      style="height: 100%;"
      [rowData]="rowData"
      [columnDefs]="colDefs"
      [defaultColDef]="defaultColDef"
      [sideBar]="true"
      rowGroupPanelShow="always"
      [cellSelection]="true"
      [rowSelection]="rowSelection"
      [statusBar]="statusBar"
      [enableFilterHandlers]="true"
    />
  `,
})
export class AppComponent {
  rowData: ICar[] = [
    { make: 'Toyota', model: 'Celica', type: 'Sports', fuel: 'Petrol', year: 2021, price: 35000 },
    { make: 'Ford', model: 'Mondeo', type: 'Sedan', fuel: 'Diesel', year: 2022, price: 32000 },
    { make: 'Porsche', model: 'Boxster', type: 'Sports', fuel: 'Petrol', year: 2023, price: 72000 },
    { make: 'Toyota', model: 'Prius', type: 'Hatchback', fuel: 'Hybrid', year: 2022, price: 29000 },
    { make: 'Toyota', model: 'RAV4', type: 'SUV', fuel: 'Hybrid', year: 2023, price: 38000 },
    { make: 'Ford', model: 'Mustang Mach-E', type: 'SUV', fuel: 'Electric', year: 2023, price: 46000 },
    { make: 'Ford', model: 'Focus', type: 'Hatchback', fuel: 'Petrol', year: 2021, price: 24000 },
    { make: 'Ford', model: 'Transit', type: 'Van', fuel: 'Diesel', year: 2022, price: 36000 },
    { make: 'Porsche', model: 'Taycan', type: 'Sedan', fuel: 'Electric', year: 2023, price: 92000 },
    { make: 'Porsche', model: 'Cayenne', type: 'SUV', fuel: 'Hybrid', year: 2022, price: 85000 },
    { make: 'Tesla', model: 'Model 3', type: 'Sedan', fuel: 'Electric', year: 2023, price: 42000 },
    { make: 'Tesla', model: 'Model Y', type: 'SUV', fuel: 'Electric', year: 2023, price: 48000 },
    { make: 'Tesla', model: 'Model S', type: 'Sedan', fuel: 'Electric', year: 2022, price: 89000 },
    { make: 'BMW', model: 'i4', type: 'Sedan', fuel: 'Electric', year: 2023, price: 56000 },
    { make: 'BMW', model: 'X5', type: 'SUV', fuel: 'Diesel', year: 2022, price: 68000 },
    { make: 'BMW', model: 'M3', type: 'Sports', fuel: 'Petrol', year: 2021, price: 78000 },
    { make: 'Volkswagen', model: 'Golf', type: 'Hatchback', fuel: 'Petrol', year: 2021, price: 26000 },
    { make: 'Volkswagen', model: 'ID.4', type: 'SUV', fuel: 'Electric', year: 2023, price: 44000 },
    { make: 'Nissan', model: 'Leaf', type: 'Hatchback', fuel: 'Electric', year: 2022, price: 30000 },
    { make: 'Honda', model: 'Civic', type: 'Hatchback', fuel: 'Petrol', year: 2022, price: 27000 },
  ];

  colDefs: ColDef<ICar>[] = [
    { field: 'make', filter: 'agSetColumnFilter' },
    { field: 'model' },
    { field: 'type', filter: 'agSetColumnFilter' },
    { field: 'fuel', filter: 'agSetColumnFilter' },
    { field: 'year', type: 'numericColumn' },
    {
      field: 'price',
      type: 'numericColumn',
      enableValue: true,
      aggFunc: 'sum',
      enableRowGroup: false,
      enablePivot: false,
      valueFormatter: (params) =>
        params.value == null ? '' : currencyFormatter.format(params.value),
    },
  ];

  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 120,
    filter: true,
    enableRowGroup: true,
    enablePivot: true,
  };

  rowSelection: RowSelectionOptions<ICar> = { mode: 'multiRow' };

  statusBar: StatusBar = {
    statusPanels: [
      { statusPanel: 'agTotalAndFilteredRowCountComponent', align: 'left' },
      { statusPanel: 'agSelectedRowCountComponent', align: 'center' },
      { statusPanel: 'agAggregationComponent', align: 'right' },
    ],
  };
}
