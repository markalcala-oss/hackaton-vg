import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { CustomerResponseDto, VehicleRequestDto, VehicleResponseDto } from '../../../core/models/workshop.model';
import { RecordStatus } from '../../../core/models/record-status.type';
import { NotificationService } from '../../../core/services/notification.service';
import { WorkshopService } from '../../../core/services/workshop.service';

@Component({
  selector: 'app-vehicles-page',
  standalone: false,
  template: `
    <section class="page">
      <header class="page-heading">
        <div><span class="eyebrow">Taller automotriz</span><h1>Vehículos</h1><p class="subtitle">Vincula cada vehículo con su propietario y consulta sus datos de identificación.</p></div>
        <button class="button button-primary" type="button" (click)="startCreate()" [disabled]="!activeCustomers.length">＋ Nuevo vehículo</button>
      </header>
      <section class="panel">
        <div class="toolbar">
          <label class="field">Estado
            <select class="control" [(ngModel)]="statusFilter" (ngModelChange)="load()"><option value="">Todos</option><option value="A">Activos</option><option value="I">Inactivos</option></select>
          </label>
          <label class="field">Propietario
            <select class="control" [(ngModel)]="customerFilter" (ngModelChange)="load()">
              <option [ngValue]="''">Todos</option><option *ngFor="let customer of customers" [ngValue]="customer.id">{{ customer.firstName }} {{ customer.lastName }}</option>
            </select>
          </label>
          <label class="field search-field">Buscar
            <input [(ngModel)]="search" placeholder="Placa, marca o modelo" />
          </label>
        </div>
        <div class="table-wrap">
          <table><thead><tr><th>Placa</th><th>Vehículo</th><th>Año</th><th>Color</th><th>Propietario</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let vehicle of filteredVehicles">
              <td><strong>{{ vehicle.plate }}</strong></td><td>{{ vehicle.brand }} {{ vehicle.model }}</td><td>{{ vehicle.year }}</td>
              <td>{{ vehicle.color || '—' }}</td><td>{{ customerName(vehicle.customer) }}</td>
              <td><app-status-badge [status]="vehicle.status"></app-status-badge></td>
              <td><div class="row-actions">
                <button class="button button-quiet" type="button" (click)="edit(vehicle)">Editar</button>
                <button *ngIf="vehicle.status === 'A'" class="button button-quiet" type="button" (click)="requestAction(vehicle, 'delete')">Desactivar</button>
                <button *ngIf="vehicle.status === 'I'" class="button button-quiet" type="button" (click)="requestAction(vehicle, 'restore')">Restaurar</button>
              </div></td>
            </tr></tbody>
          </table>
          <div *ngIf="loading" class="empty-state">Cargando vehículos…</div>
          <div *ngIf="!loading && !filteredVehicles.length" class="empty-state">No se encontraron vehículos.</div>
        </div>
      </section>
      <div *ngIf="formOpen" class="modal-backdrop" (click)="closeForm()">
        <section class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <span class="eyebrow">{{ editing ? 'Actualizar registro' : 'Nuevo registro' }}</span><h2>{{ editing ? 'Editar vehículo' : 'Registrar vehículo' }}</h2>
          <form (ngSubmit)="save()"><div class="form-grid">
            <label class="field">Placa *<input name="plate" [(ngModel)]="form.plate" required maxlength="20" /></label>
            <label class="field">Marca *<input name="brand" [(ngModel)]="form.brand" required maxlength="80" /></label>
            <label class="field">Modelo *<input name="model" [(ngModel)]="form.model" required maxlength="100" /></label>
            <label class="field">Año *<input name="year" type="number" [(ngModel)]="form.year" required min="1886" [max]="currentYear + 1" /></label>
            <label class="field">Color<input name="color" [(ngModel)]="form.color" maxlength="50" /></label>
            <label class="field">Propietario *
              <select name="customerId" [(ngModel)]="form.customerId" required>
                <option [ngValue]="0" disabled>Selecciona un cliente activo</option>
                <option *ngFor="let customer of activeCustomers" [ngValue]="customer.id">{{ customer.firstName }} {{ customer.lastName }} · {{ customer.documentNumber }}</option>
              </select>
            </label>
          </div><div class="form-actions">
            <button class="button button-secondary" type="button" (click)="closeForm()">Cancelar</button>
            <button class="button button-primary" type="submit" [disabled]="saving || !form.customerId">{{ saving ? 'Guardando…' : 'Guardar vehículo' }}</button>
          </div></form>
        </section>
      </div>
      <app-confirm-dialog [open]="!!pending" [title]="pending?.action === 'delete' ? 'Desactivar vehículo' : 'Restaurar vehículo'"
        [message]="pending?.action === 'delete' ? 'El vehículo quedará inactivo y conservará su historial.' : 'El vehículo volverá a estar activo.'"
        [confirmLabel]="pending?.action === 'delete' ? 'Desactivar' : 'Restaurar'" [danger]="pending?.action === 'delete'"
        (confirmed)="confirmAction()" (cancel)="pending = null"></app-confirm-dialog>
    </section>
  `,
  styles: [`.search-field { flex: 1; min-width: 200px; }`],
})
export class VehiclesPageComponent implements OnInit {
  vehicles: VehicleResponseDto[] = [];
  customers: CustomerResponseDto[] = [];
  statusFilter: '' | RecordStatus = '';
  customerFilter: '' | number = '';
  search = '';
  loading = false;
  saving = false;
  formOpen = false;
  editing: VehicleResponseDto | null = null;
  pending: { vehicle: VehicleResponseDto; action: 'delete' | 'restore' } | null = null;
  form: VehicleRequestDto = this.emptyForm();
  readonly currentYear = new Date().getFullYear();

  constructor(private readonly api: WorkshopService, private readonly notifications: NotificationService) {}

  ngOnInit(): void {
    this.api.getCustomers({ status: 'A' }).subscribe((customers) => { this.customers = customers; });
    this.load();
  }

  get activeCustomers(): CustomerResponseDto[] {
    return this.customers.filter((customer) => customer.status === 'A');
  }

  get filteredVehicles(): VehicleResponseDto[] {
    const term = this.search.trim().toLocaleLowerCase();
    return this.vehicles.filter((vehicle) =>
      !term || `${vehicle.plate} ${vehicle.brand} ${vehicle.model}`.toLocaleLowerCase().includes(term),
    );
  }

  customerName(customer: CustomerResponseDto): string {
    return `${customer.firstName} ${customer.lastName}`;
  }

  load(): void {
    this.loading = true;
    this.api.getVehicles({
      status: this.statusFilter || undefined,
      customerId: this.customerFilter === '' ? undefined : this.customerFilter,
    }).pipe(finalize(() => { this.loading = false; }))
      .subscribe((vehicles) => { this.vehicles = vehicles; });
  }

  startCreate(): void {
    this.editing = null;
    this.form = this.emptyForm();
    this.formOpen = true;
  }

  edit(vehicle: VehicleResponseDto): void {
    this.editing = vehicle;
    this.form = {
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      color: vehicle.color ?? '',
      customerId: vehicle.customer.id,
    };
    this.formOpen = true;
  }

  closeForm(): void { this.formOpen = false; this.editing = null; }

  save(): void {
    const value = { ...this.form, plate: this.form.plate.trim(), brand: this.form.brand.trim(), model: this.form.model.trim() };
    if (!value.plate || !value.brand || !value.model || !value.customerId || this.saving) return;
    this.saving = true;
    const request = this.editing ? this.api.updateVehicle(this.editing.id, value) : this.api.createVehicle(value);
    request.pipe(finalize(() => { this.saving = false; })).subscribe(() => {
      this.notifications.success(this.editing ? 'Vehículo actualizado.' : 'Vehículo registrado.');
      this.closeForm();
      this.load();
    });
  }

  requestAction(vehicle: VehicleResponseDto, action: 'delete' | 'restore'): void {
    this.pending = { vehicle, action };
  }

  confirmAction(): void {
    if (!this.pending) return;
    const { vehicle, action } = this.pending;
    const onSuccess = (): void => {
      this.notifications.success(action === 'delete' ? 'Vehículo desactivado.' : 'Vehículo restaurado.');
      this.pending = null;
      this.load();
    };
    if (action === 'delete') {
      this.api.deleteVehicle(vehicle.id).subscribe(onSuccess);
    } else {
      this.api.restoreVehicle(vehicle.id).subscribe(onSuccess);
    }
  }

  private emptyForm(): VehicleRequestDto {
    return { plate: '', brand: '', model: '', year: this.currentYear, color: '', customerId: 0 };
  }
}
