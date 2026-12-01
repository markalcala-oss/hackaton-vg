import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { WorkshopRoutingModule } from './workshop-routing.module';
import { CatalogPageComponent } from './pages/catalog-page.component';
import { CustomersPageComponent } from './pages/customers-page.component';
import { FilesPageComponent } from './pages/files-page.component';
import { OrdersPageComponent } from './pages/orders-page.component';
import { VehiclesPageComponent } from './pages/vehicles-page.component';

@NgModule({
  declarations: [
    CatalogPageComponent,
    CustomersPageComponent,
    FilesPageComponent,
    OrdersPageComponent,
    VehiclesPageComponent,
  ],
  imports: [SharedModule, WorkshopRoutingModule],
})
export class WorkshopModule {}
