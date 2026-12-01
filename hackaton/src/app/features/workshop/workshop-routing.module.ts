import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CatalogPageComponent } from './pages/catalog-page.component';
import { CustomersPageComponent } from './pages/customers-page.component';
import { FilesPageComponent } from './pages/files-page.component';
import { OrdersPageComponent } from './pages/orders-page.component';
import { VehiclesPageComponent } from './pages/vehicles-page.component';

const routes: Routes = [
  { path: 'customers', component: CustomersPageComponent },
  { path: 'vehicles', component: VehiclesPageComponent },
  { path: 'catalog', component: CatalogPageComponent },
  { path: 'orders', component: OrdersPageComponent },
  { path: 'files', component: FilesPageComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WorkshopRoutingModule {}
