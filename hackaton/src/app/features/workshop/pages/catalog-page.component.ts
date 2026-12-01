import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import {
  PartServiceFilters,
  PartServiceRequestDto,
  PartServiceResponseDto,
  PartServiceType,
} from '../../../core/models/workshop.model';
import { RecordStatus } from '../../../core/models/record-status.type';
import { NotificationService } from '../../../core/services/notification.service';
import { WorkshopService } from '../../../core/services/workshop.service';

@Component({
  selector: 'app-catalog-page',
  standalone: false,
  template: `
    <section class="page">
      <header class="page-heading">
        <div><span class="eyebrow">Inventario de taller</span><h1>Repuestos y servicios</h1><p class="subtitle">Controla precios, existencias y alertas de stock mínimo.</p></div>
        <button class="button button-primary" type="button" (click)="startCreate()">＋ Nuevo registro</button>
      </header>
      <section class="panel">
        <div class="toolbar">
          <label class="field">Estado
            <select class="control" [(ngModel)]="statusFilter" (ngModelChange)="load()"><option value="">Todos</option><option value="A">Activos</option><option value="I">Inactivos</option></select>
          </label>
          <label class="field">Tipo
            <select class="control" [(ngModel)]="typeFilter" (ngModelChange)="load()"><option value="">Todos</option><option value="REPUESTO">Repuestos</option><option value="SERVICIO">Servicios</option></select>
          </label>
          <label class="check-field"><input type="checkbox" [(ngModel)]="lowStockOnly" (ngModelChange)="load()" /> Solo stock bajo</label>
          <label class="field search-field">Buscar<input [(ngModel)]="search" placeholder="Código o nombre" /></label>
        </div>
        <div class="table-wrap">
          <table><thead><tr><th>Código</th><th>Nombre</th><th>Tipo</th><th>Precio unitario</th><th>Stock</th><th>Mínimo</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let entry of filteredEntries">
              <td><strong>{{ entry.code }}</strong></td><td>{{ entry.name }}<small class="description">{{ entry.description || '' }}</small></td>
              <td>{{ entry.type === 'REPUESTO' ? 'Repuesto' : 'Servicio' }}</td>
              <td>{{ entry.unitCost | currency:'PEN':'symbol':'1.2-2' }}</td>
              <td><strong [class.low-stock]="entry.lowStockAlert">{{ entry.stock ?? 0 }}</strong><span *ngIf="entry.lowStockAlert" class="alert-text"> · Bajo</span></td>
              <td>{{ entry.minStock ?? 0 }}</td><td><app-status-badge [status]="entry.status"></app-status-badge></td>
              <td><div class="row-actions">
                <button class="button button-quiet" type="button" (click)="edit(entry)">Editar</button>
                <button *ngIf="entry.status === 'A'" class="button button-quiet" type="button" (click)="requestAction(entry, 'delete')">Desactivar</button>
                <button *ngIf="entry.status === 'I'" class="button button-quiet" type="button" (click)="requestAction(entry, 'restore')">Restaurar</button>
              </div></td>
            </tr></tbody>
          </table>
          <div *ngIf="loading" class="empty-state">Cargando catálogo…</div>
          <div *ngIf="!loading && !filteredEntries.length" class="empty-state">No se encontraron repuestos o servicios.</div>
        </div>
      </section>
      <div *ngIf="formOpen" class="modal-backdrop" (click)="closeForm()">
        <section class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <span class="eyebrow">{{ editing ? 'Actualizar catálogo' : 'Nuevo elemento' }}</span><h2>{{ editing ? 'Editar repuesto o servicio' : 'Crear repuesto o servicio' }}</h2>
          <form (ngSubmit)="save()"><div class="form-grid">
            <label class="field">Código *<input name="code" [(ngModel)]="form.code" required maxlength="50" /></label>
            <label class="field">Nombre *<input name="name" [(ngModel)]="form.name" required maxlength="150" /></label>
            <label class="field">Tipo *
              <select name="type" [(ngModel)]="form.type" required><option value="REPUESTO">Repuesto</option><option value="SERVICIO">Servicio</option></select>
            </label>
            <label class="field">Precio unitario *
              <input name="unitCost" type="number" [(ngModel)]="form.unitCost" required min="0" step="0.01" />
            </label>
            <ng-container *ngIf="form.type === 'REPUESTO'">
              <label class="field">Existencias *<input name="stock" type="number" [(ngModel)]="form.stock" required min="0" step="1" /></label>
              <label class="field">Stock mínimo *<input name="minStock" type="number" [(ngModel)]="form.minStock" required min="0" step="1" /></label>
            </ng-container>
            <label class="field wide">Descripción<textarea name="description" [(ngModel)]="form.description" maxlength="500"></textarea></label>
          </div><div class="form-actions">
            <button class="button button-secondary" type="button" (click)="closeForm()">Cancelar</button>
            <button class="button button-primary" type="submit" [disabled]="saving">{{ saving ? 'Guardando…' : 'Guardar elemento' }}</button>
          </div></form>
        </section>
      </div>
      <app-confirm-dialog [open]="!!pending" [title]="pending?.action === 'delete' ? 'Desactivar registro' : 'Restaurar registro'"
        [message]="pending?.action === 'delete' ? 'El registro quedará inactivo y podrás restaurarlo después.' : 'El registro volverá a estar activo.'"
        [confirmLabel]="pending?.action === 'delete' ? 'Desactivar' : 'Restaurar'" [danger]="pending?.action === 'delete'"
        (confirmed)="confirmAction()" (cancel)="pending = null"></app-confirm-dialog>
    </section>
  `,
  styles: [`
    .search-field { flex: 1; min-width: 180px; }
    .check-field { display: flex; align-items: center; gap: 8px; min-height: 42px; color: #344054; font-size: .875rem; font-weight: 650; }
    .description { display: block; max-width: 220px; overflow: hidden; color: var(--color-muted); text-overflow: ellipsis; white-space: nowrap; }
    .low-stock, .alert-text { color: var(--color-danger); }
  `],
})
export class CatalogPageComponent implements OnInit {
  entries: PartServiceResponseDto[] = [];
  statusFilter: '' | RecordStatus = '';
  typeFilter: '' | PartServiceType = '';
  lowStockOnly = false;
  search = '';
  loading = false;
  saving = false;
  formOpen = false;
  editing: PartServiceResponseDto | null = null;
  pending: { entry: PartServiceResponseDto; action: 'delete' | 'restore' } | null = null;
  form: PartServiceRequestDto = this.emptyForm();

  constructor(private readonly api: WorkshopService, private readonly notifications: NotificationService) {}

  ngOnInit(): void { this.load(); }

  get filteredEntries(): PartServiceResponseDto[] {
    const term = this.search.trim().toLocaleLowerCase();
    return this.entries.filter((entry) => !term || `${entry.code} ${entry.name}`.toLocaleLowerCase().includes(term));
  }

  load(): void {
    const filters: PartServiceFilters = {
      status: this.statusFilter || undefined,
      type: this.typeFilter || undefined,
      lowStockOnly: this.lowStockOnly || undefined,
    };
    this.loading = true;
    this.api.getPartsServices(filters).pipe(finalize(() => { this.loading = false; }))
      .subscribe((entries) => { this.entries = entries; });
  }

  startCreate(): void {
    this.editing = null;
    this.form = this.emptyForm();
    this.formOpen = true;
  }

  edit(entry: PartServiceResponseDto): void {
    this.editing = entry;
    this.form = {
      code: entry.code,
      name: entry.name,
      description: entry.description ?? '',
      type: entry.type,
      unitCost: entry.unitCost,
      stock: entry.stock ?? 0,
      minStock: entry.minStock ?? 0,
    };
    this.formOpen = true;
  }

  closeForm(): void { this.formOpen = false; this.editing = null; }

  save(): void {
    const value: PartServiceRequestDto = {
      ...this.form,
      code: this.form.code.trim(),
      name: this.form.name.trim(),
      stock: this.form.type === 'REPUESTO' ? this.form.stock : 0,
      minStock: this.form.type === 'REPUESTO' ? this.form.minStock : 0,
    };
    if (!value.code || !value.name || this.saving || value.unitCost < 0) return;
    this.saving = true;
    const request = this.editing
      ? this.api.updatePartService(this.editing.id, value)
      : this.api.createPartService(value);
    request.pipe(finalize(() => { this.saving = false; })).subscribe(() => {
      this.notifications.success(this.editing ? 'Registro actualizado.' : 'Registro creado.');
      this.closeForm();
      this.load();
    });
  }

  requestAction(entry: PartServiceResponseDto, action: 'delete' | 'restore'): void {
    this.pending = { entry, action };
  }

  confirmAction(): void {
    if (!this.pending) return;
    const { entry, action } = this.pending;
    const onSuccess = (): void => {
      this.notifications.success(action === 'delete' ? 'Registro desactivado.' : 'Registro restaurado.');
      this.pending = null;
      this.load();
    };
    if (action === 'delete') {
      this.api.deletePartService(entry.id).subscribe(onSuccess);
    } else {
      this.api.restorePartService(entry.id).subscribe(onSuccess);
    }
  }

  private emptyForm(): PartServiceRequestDto {
    return { code: '', name: '', description: '', type: 'REPUESTO', unitCost: 0, stock: 0, minStock: 0 };
  }
}
