import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { CustomerRequestDto, CustomerResponseDto } from '../../../core/models/workshop.model';
import { RecordStatus } from '../../../core/models/record-status.type';
import { NotificationService } from '../../../core/services/notification.service';
import { WorkshopService } from '../../../core/services/workshop.service';

@Component({
  selector: 'app-customers-page',
  standalone: false,
  template: `
    <section class="page">
      <header class="page-heading">
        <div><span class="eyebrow">Taller automotriz</span><h1>Clientes</h1><p class="subtitle">Administra los datos de contacto y documentos de tus clientes.</p></div>
        <button class="button button-primary" type="button" (click)="startCreate()">＋ Nuevo cliente</button>
      </header>
      <section class="panel">
        <div class="toolbar">
          <label class="field">Estado
            <select class="control" [(ngModel)]="statusFilter" (ngModelChange)="load()">
              <option value="">Todos</option><option value="A">Activos</option><option value="I">Inactivos</option>
            </select>
          </label>
          <label class="field search-field">Buscar
            <input [(ngModel)]="search" placeholder="Documento, nombre o correo" />
          </label>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Documento</th><th>Cliente</th><th>Teléfono</th><th>Correo</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let customer of filteredCustomers">
              <td><strong>{{ customer.documentNumber }}</strong></td>
              <td>{{ customer.firstName }} {{ customer.lastName }}</td>
              <td>{{ customer.phone || '—' }}</td><td>{{ customer.email || '—' }}</td>
              <td><app-status-badge [status]="customer.status"></app-status-badge></td>
              <td><div class="row-actions">
                <button class="button button-quiet" type="button" (click)="edit(customer)">Editar</button>
                <button *ngIf="customer.status === 'A'" class="button button-quiet" type="button" (click)="requestAction(customer, 'delete')">Desactivar</button>
                <button *ngIf="customer.status === 'I'" class="button button-quiet" type="button" (click)="requestAction(customer, 'restore')">Restaurar</button>
              </div></td>
            </tr></tbody>
          </table>
          <div *ngIf="loading" class="empty-state">Cargando clientes…</div>
          <div *ngIf="!loading && !filteredCustomers.length" class="empty-state">No se encontraron clientes.</div>
        </div>
      </section>
      <div *ngIf="formOpen" class="modal-backdrop" (click)="closeForm()">
        <section class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <span class="eyebrow">{{ editing ? 'Actualizar registro' : 'Nuevo registro' }}</span>
          <h2>{{ editing ? 'Editar cliente' : 'Registrar cliente' }}</h2>
          <form (ngSubmit)="save()">
            <div class="form-grid">
              <label class="field">Documento *
                <input name="documentNumber" [(ngModel)]="form.documentNumber" required maxlength="30" />
              </label>
              <label class="field">Nombres *
                <input name="firstName" [(ngModel)]="form.firstName" required maxlength="100" />
              </label>
              <label class="field">Apellidos *
                <input name="lastName" [(ngModel)]="form.lastName" required maxlength="100" />
              </label>
              <label class="field">Teléfono
                <input name="phone" [(ngModel)]="form.phone" maxlength="30" />
              </label>
              <label class="field">Correo
                <input name="email" type="email" [(ngModel)]="form.email" maxlength="150" />
              </label>
              <label class="field">Dirección
                <input name="address" [(ngModel)]="form.address" maxlength="255" />
              </label>
            </div>
            <div class="form-actions">
              <button class="button button-secondary" type="button" (click)="closeForm()">Cancelar</button>
              <button class="button button-primary" type="submit" [disabled]="saving">{{ saving ? 'Guardando…' : 'Guardar cliente' }}</button>
            </div>
          </form>
        </section>
      </div>
      <app-confirm-dialog [open]="!!pending" [title]="pending?.action === 'delete' ? 'Desactivar cliente' : 'Restaurar cliente'"
        [message]="pending?.action === 'delete' ? 'El cliente quedará inactivo; sus registros relacionados se conservan.' : 'El cliente volverá a estar activo.'"
        [confirmLabel]="pending?.action === 'delete' ? 'Desactivar' : 'Restaurar'" [danger]="pending?.action === 'delete'"
        (confirmed)="confirmAction()" (cancel)="pending = null"></app-confirm-dialog>
    </section>
  `,
  styles: [`.search-field { flex: 1; min-width: 220px; }`],
})
export class CustomersPageComponent implements OnInit {
  customers: CustomerResponseDto[] = [];
  statusFilter: '' | RecordStatus = '';
  search = '';
  loading = false;
  saving = false;
  formOpen = false;
  editing: CustomerResponseDto | null = null;
  pending: { customer: CustomerResponseDto; action: 'delete' | 'restore' } | null = null;
  form: CustomerRequestDto = this.emptyForm();

  constructor(private readonly api: WorkshopService, private readonly notifications: NotificationService) {}

  ngOnInit(): void { this.load(); }

  get filteredCustomers(): CustomerResponseDto[] {
    const term = this.search.trim().toLocaleLowerCase();
    return this.customers.filter((customer) =>
      !term || `${customer.documentNumber} ${customer.firstName} ${customer.lastName} ${customer.email ?? ''}`.toLocaleLowerCase().includes(term),
    );
  }

  load(): void {
    this.loading = true;
    this.api.getCustomers({ status: this.statusFilter || undefined })
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe((customers) => { this.customers = customers; });
  }

  startCreate(): void {
    this.editing = null;
    this.form = this.emptyForm();
    this.formOpen = true;
  }

  edit(customer: CustomerResponseDto): void {
    this.editing = customer;
    this.form = {
      documentNumber: customer.documentNumber,
      firstName: customer.firstName,
      lastName: customer.lastName,
      phone: customer.phone ?? '',
      email: customer.email ?? '',
      address: customer.address ?? '',
    };
    this.formOpen = true;
  }

  closeForm(): void { this.formOpen = false; this.editing = null; }

  save(): void {
    const value = {
      ...this.form,
      documentNumber: this.form.documentNumber.trim(),
      firstName: this.form.firstName.trim(),
      lastName: this.form.lastName.trim(),
    };
    if (!value.documentNumber || !value.firstName || !value.lastName || this.saving) return;
    this.saving = true;
    const request = this.editing
      ? this.api.updateCustomer(this.editing.id, value)
      : this.api.createCustomer(value);
    request.pipe(finalize(() => { this.saving = false; })).subscribe(() => {
      this.notifications.success(this.editing ? 'Cliente actualizado.' : 'Cliente registrado.');
      this.closeForm();
      this.load();
    });
  }

  requestAction(customer: CustomerResponseDto, action: 'delete' | 'restore'): void {
    this.pending = { customer, action };
  }

  confirmAction(): void {
    if (!this.pending) return;
    const { customer, action } = this.pending;
    const onSuccess = (): void => {
      this.notifications.success(action === 'delete' ? 'Cliente desactivado.' : 'Cliente restaurado.');
      this.pending = null;
      this.load();
    };
    if (action === 'delete') {
      this.api.deleteCustomer(customer.id).subscribe(onSuccess);
    } else {
      this.api.restoreCustomer(customer.id).subscribe(onSuccess);
    }
  }

  private emptyForm(): CustomerRequestDto {
    return { documentNumber: '', firstName: '', lastName: '', phone: '', email: '', address: '' };
  }
}
