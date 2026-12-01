import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import {
  MaintenanceOrderFilters,
  MaintenanceOrderRequestDto,
  MaintenanceOrderResponseDto,
  OrderStatus,
  PartServiceResponseDto,
  VehicleResponseDto,
} from '../../../core/models/workshop.model';
import { RecordStatus } from '../../../core/models/record-status.type';
import { NotificationService } from '../../../core/services/notification.service';
import { WorkshopFileService } from '../../../core/services/workshop-file.service';
import { WorkshopService } from '../../../core/services/workshop.service';
import { downloadBlob } from '../../../shared/utils/file-download.util';

@Component({
  selector: 'app-orders-page',
  standalone: false,
  template: `
    <section class="page">
      <header class="page-heading">
        <div><span class="eyebrow">Servicio de taller</span><h1>Órdenes de mantenimiento</h1><p class="subtitle">Registra trabajos, gestiona detalles e inventario y consulta el historial cronológico del vehículo.</p></div>
        <button class="button button-primary" type="button" (click)="startCreate()" [disabled]="!activeVehicles.length">＋ Nueva orden</button>
      </header>
      <section class="panel">
        <div class="toolbar">
          <label class="field">Registro
            <select class="control" [(ngModel)]="statusFilter" (ngModelChange)="load()"><option value="">Todos</option><option value="A">Activos</option><option value="I">Inactivos</option></select>
          </label>
          <label class="field">Estado de orden
            <select class="control" [(ngModel)]="orderStatusFilter" (ngModelChange)="load()"><option value="">Todos</option><option value="PENDIENTE">Pendiente</option><option value="EN_PROCESO">En proceso</option><option value="FINALIZADO">Finalizado</option></select>
          </label>
          <label class="field">Vehículo
            <select class="control" [(ngModel)]="vehicleFilter" (ngModelChange)="load()"><option [ngValue]="''">Todos</option><option *ngFor="let vehicle of vehicles" [ngValue]="vehicle.id">{{ vehicle.plate }} · {{ vehicle.brand }} {{ vehicle.model }}</option></select>
          </label>
        </div>
        <div class="table-wrap">
          <table><thead><tr><th>Orden</th><th>Vehículo</th><th>Ingreso</th><th>Técnico</th><th>Estado</th><th>Total</th><th>Estado registro</th><th>Acciones</th></tr></thead>
            <tbody><ng-container *ngFor="let order of orders">
              <tr>
                <td><strong>{{ order.orderCode }}</strong><small class="description">{{ order.reportedIssue }}</small></td>
                <td>{{ order.vehicle.plate }} · {{ order.vehicle.brand }} {{ order.vehicle.model }}</td>
                <td>{{ order.entryDate | date:'short' }}</td><td>{{ order.assignedTechnician }}</td>
                <td><select class="status-select" [ngModel]="order.orderStatus" (ngModelChange)="changeStatus(order, $event)" [disabled]="order.status === 'I' || statusUpdating === order.id">
                  <option value="PENDIENTE">Pendiente</option><option value="EN_PROCESO">En proceso</option><option value="FINALIZADO">Finalizado</option>
                </select></td>
                <td>{{ order.totalCost | currency:'PEN':'symbol':'1.2-2' }}</td>
                <td><app-status-badge [status]="order.status"></app-status-badge></td>
                <td><div class="row-actions">
                  <button class="button button-quiet" type="button" (click)="edit(order)">Editar</button>
                  <button class="button button-quiet" type="button" (click)="toggleDetails(order.id)">Detalles</button>
                  <button *ngIf="order.status === 'A'" class="button button-quiet" type="button" (click)="requestAction(order, 'delete')">Desactivar</button>
                  <button *ngIf="order.status === 'I'" class="button button-quiet" type="button" (click)="requestAction(order, 'restore')">Restaurar</button>
                </div></td>
              </tr>
              <tr *ngIf="expandedOrderId === order.id" class="detail-row"><td colspan="8">
                <div class="detail-heading"><strong>Detalles · {{ order.orderCode }}</strong><span>Mano de obra: {{ order.laborCost | currency:'PEN':'symbol':'1.2-2' }}</span></div>
                <div class="table-wrap" *ngIf="order.details.length"><table class="nested-table"><thead><tr><th>Artículo/servicio</th><th>Tipo</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead>
                  <tbody><tr *ngFor="let detail of order.details"><td>{{ detail.code }} · {{ detail.name }}</td><td>{{ detail.type === 'REPUESTO' ? 'Repuesto' : 'Servicio' }}</td><td>{{ detail.quantity }}</td><td>{{ detail.subtotal | currency:'PEN':'symbol':'1.2-2' }}</td>
                    <td><button class="button button-quiet" type="button" [disabled]="order.status === 'I'" (click)="removeDetail(order, detail.id)">Quitar</button></td></tr></tbody>
                </table></div>
                <p *ngIf="!order.details.length" class="muted">Esta orden todavía no tiene detalles.</p>
                <div class="add-detail" *ngIf="order.status === 'A'">
                  <label class="field">Repuesto o servicio
                    <select class="control" [(ngModel)]="selectedPartId"><option [ngValue]="0">Selecciona un elemento</option>
                      <option *ngFor="let part of activeParts" [ngValue]="part.id">{{ part.code }} · {{ part.name }} ({{ part.type === 'REPUESTO' ? 'Repuesto' : 'Servicio' }}{{ part.type === 'REPUESTO' ? ', stock ' + part.stock : '' }})</option>
                    </select>
                  </label>
                  <label class="field quantity-field">Cantidad<input class="control" type="number" min="1" step="1" [(ngModel)]="detailQuantity" /></label>
                  <button class="button button-primary" type="button" [disabled]="!selectedPartId || detailQuantity < 1" (click)="addDetail(order)">Agregar</button>
                </div>
              </td></tr>
            </ng-container></tbody>
          </table>
          <div *ngIf="loading" class="empty-state">Cargando órdenes…</div>
          <div *ngIf="!loading && !orders.length" class="empty-state">No se encontraron órdenes para los filtros seleccionados.</div>
        </div>
      </section>
      <section class="panel history-panel">
        <div class="history-heading"><div><span class="eyebrow">Seguimiento</span><h2>Historial por vehículo</h2><p class="subtitle">Las órdenes se muestran por fecha de ingreso, de más reciente a más antigua.</p></div>
          <div class="history-controls">
            <label class="field">Vehículo<select class="control" [(ngModel)]="historyVehicleId"><option [ngValue]="0">Selecciona un vehículo</option><option *ngFor="let vehicle of vehicles" [ngValue]="vehicle.id">{{ vehicle.plate }} · {{ vehicle.brand }} {{ vehicle.model }}</option></select></label>
            <button class="button button-secondary" type="button" [disabled]="!historyVehicleId || historyLoading" (click)="loadHistory()">Ver historial</button>
            <button class="button button-secondary" type="button" [disabled]="!historyVehicleId || exportingHistory" (click)="exportHistory('pdf')">PDF</button>
            <button class="button button-secondary" type="button" [disabled]="!historyVehicleId || exportingHistory" (click)="exportHistory('excel')">Excel</button>
          </div>
        </div>
        <div *ngIf="historyLoading" class="empty-state">Cargando historial…</div>
        <div *ngIf="historyVehicleId && !historyLoading && history.length === 0" class="empty-state">Este vehículo aún no tiene órdenes en su historial.</div>
        <div class="history-list" *ngIf="history.length">
          <article class="history-item" *ngFor="let order of history">
            <div class="history-date">{{ order.entryDate | date:'mediumDate' }}</div>
            <div class="history-content">
              <div class="history-title"><strong>{{ order.orderCode }}</strong><span class="order-state" [attr.data-state]="order.orderStatus">{{ statusLabel(order.orderStatus) }}</span></div>
              <p>{{ order.reportedIssue }}</p><small>Técnico: {{ order.assignedTechnician }} · Total: {{ order.totalCost | currency:'PEN':'symbol':'1.2-2' }}</small>
              <ul *ngIf="order.details.length"><li *ngFor="let detail of order.details">{{ detail.name }} × {{ detail.quantity }}</li></ul>
            </div>
          </article>
        </div>
      </section>
      <div *ngIf="formOpen" class="modal-backdrop" (click)="closeForm()">
        <section class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <span class="eyebrow">{{ editing ? 'Actualizar orden' : 'Nuevo trabajo' }}</span><h2>{{ editing ? 'Editar orden' : 'Registrar orden' }}</h2>
          <form (ngSubmit)="save()"><div class="form-grid">
            <label class="field">Código de orden *<input name="orderCode" [(ngModel)]="form.orderCode" required maxlength="50" /></label>
            <label class="field">Vehículo *
              <select name="vehicleId" [(ngModel)]="form.vehicleId" required><option [ngValue]="0" disabled>Selecciona un vehículo activo</option>
                <option *ngFor="let vehicle of activeVehicles" [ngValue]="vehicle.id">{{ vehicle.plate }} · {{ vehicle.brand }} {{ vehicle.model }}</option></select>
            </label>
            <label class="field wide">Problema reportado *<textarea name="reportedIssue" [(ngModel)]="form.reportedIssue" required maxlength="1000"></textarea></label>
            <label class="field">Técnico asignado *<input name="assignedTechnician" [(ngModel)]="form.assignedTechnician" required maxlength="150" /></label>
            <label class="field">Fecha de ingreso *<input name="entryDate" type="datetime-local" [(ngModel)]="entryDateInput" required /></label>
            <label class="field">Costo de mano de obra<input name="laborCost" type="number" min="0" step="0.01" [(ngModel)]="form.laborCost" /></label>
          </div>
          <p class="help-box">Los costos de repuestos/servicios y el total son calculados por la API. Agrega los detalles desde la fila de la orden para aplicar las validaciones de stock.</p>
          <div class="form-actions"><button class="button button-secondary" type="button" (click)="closeForm()">Cancelar</button>
            <button class="button button-primary" type="submit" [disabled]="saving || !form.vehicleId">{{ saving ? 'Guardando…' : 'Guardar orden' }}</button></div></form>
        </section>
      </div>
      <app-confirm-dialog [open]="!!pending" [title]="pending?.action === 'delete' ? 'Desactivar orden' : 'Restaurar orden'"
        [message]="pending?.action === 'delete' ? 'La orden quedará inactiva y se conservará en el historial.' : 'La orden volverá a estar activa.'"
        [confirmLabel]="pending?.action === 'delete' ? 'Desactivar' : 'Restaurar'" [danger]="pending?.action === 'delete'"
        (confirmed)="confirmAction()" (cancel)="pending = null"></app-confirm-dialog>
    </section>
  `,
  styles: [`
    .description { display: block; max-width: 240px; overflow: hidden; color: var(--color-muted); text-overflow: ellipsis; white-space: nowrap; }
    .status-select { min-height: 36px; padding: 6px 9px; border: 1px solid var(--color-border); border-radius: 8px; background: white; }
    .detail-row td { padding: 20px; background: #f8f9fc; }
    .detail-heading, .history-heading, .history-title { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .detail-heading { margin-bottom: 12px; }
    .nested-table th, .nested-table td { padding: 9px; }
    .muted, .detail-heading span { color: var(--color-muted); font-size: .875rem; }
    .add-detail { display: flex; align-items: end; gap: 12px; margin-top: 16px; }
    .add-detail .field:first-child { flex: 1; }
    .quantity-field { width: 120px; }
    .history-panel { margin-top: 22px; }
    .history-heading { align-items: flex-end; margin-bottom: 22px; }
    .history-heading h2 { margin: 6px 0; }
    .history-controls { display: flex; align-items: end; flex-wrap: wrap; gap: 8px; }
    .history-controls .field { min-width: 210px; }
    .history-list { display: grid; }
    .history-item { display: grid; grid-template-columns: 130px 1fr; gap: 18px; padding: 18px 0; border-top: 1px solid var(--color-border); }
    .history-date { color: var(--color-primary); font-weight: 750; }
    .history-title { justify-content: flex-start; }
    .history-content p { margin: 7px 0; }
    .history-content small { color: var(--color-muted); }
    .history-content ul { display: flex; flex-wrap: wrap; gap: 8px 26px; padding-left: 18px; color: #475467; }
    .order-state { padding: 4px 8px; border-radius: 20px; background: #edf2ff; color: #3157d5; font-size: .75rem; font-weight: 700; }
    .order-state[data-state='FINALIZADO'] { background: #e8f7ee; color: #16794b; }
    .order-state[data-state='EN_PROCESO'] { background: #fff4dc; color: #9a6410; }
    @media (max-width: 700px) { .history-heading, .add-detail { align-items: stretch; flex-direction: column; } .history-item { grid-template-columns: 1fr; gap: 6px; } .quantity-field { width: auto; } }
  `],
})
export class OrdersPageComponent implements OnInit {
  orders: MaintenanceOrderResponseDto[] = [];
  vehicles: VehicleResponseDto[] = [];
  activeParts: PartServiceResponseDto[] = [];
  statusFilter: '' | RecordStatus = '';
  orderStatusFilter: '' | OrderStatus = '';
  vehicleFilter: '' | number = '';
  loading = false;
  saving = false;
  formOpen = false;
  editing: MaintenanceOrderResponseDto | null = null;
  pending: { order: MaintenanceOrderResponseDto; action: 'delete' | 'restore' } | null = null;
  form: MaintenanceOrderRequestDto = this.emptyForm();
  entryDateInput = this.localDateTime(new Date());
  expandedOrderId: number | null = null;
  selectedPartId = 0;
  detailQuantity = 1;
  statusUpdating: number | null = null;
  historyVehicleId = 0;
  history: MaintenanceOrderResponseDto[] = [];
  historyLoading = false;
  exportingHistory = false;

  constructor(
    private readonly api: WorkshopService,
    private readonly files: WorkshopFileService,
    private readonly notifications: NotificationService,
  ) {}

  ngOnInit(): void {
    this.api.getVehicles().subscribe((vehicles) => { this.vehicles = vehicles; });
    this.api.getPartsServices({ status: 'A' }).subscribe((parts) => { this.activeParts = parts; });
    this.load();
  }

  get activeVehicles(): VehicleResponseDto[] {
    return this.vehicles.filter((vehicle) => vehicle.status === 'A');
  }

  load(): void {
    const filters: MaintenanceOrderFilters = {
      status: this.statusFilter || undefined,
      orderStatus: this.orderStatusFilter || undefined,
      vehicleId: this.vehicleFilter === '' ? undefined : this.vehicleFilter,
    };
    this.loading = true;
    this.api.getOrders(filters).pipe(finalize(() => { this.loading = false; }))
      .subscribe((orders) => { this.orders = orders; });
  }

  startCreate(): void {
    this.editing = null;
    this.form = this.emptyForm();
    this.entryDateInput = this.localDateTime(new Date());
    this.formOpen = true;
  }

  edit(order: MaintenanceOrderResponseDto): void {
    this.editing = order;
    this.form = {
      orderCode: order.orderCode,
      vehicleId: order.vehicle.id,
      reportedIssue: order.reportedIssue,
      assignedTechnician: order.assignedTechnician,
      laborCost: order.laborCost,
      entryDate: order.entryDate,
    };
    this.entryDateInput = this.localDateTime(new Date(order.entryDate));
    this.formOpen = true;
  }

  closeForm(): void { this.formOpen = false; this.editing = null; }

  save(): void {
    if (!this.form.vehicleId || !this.entryDateInput || !this.form.orderCode.trim() ||
      !this.form.reportedIssue.trim() || !this.form.assignedTechnician.trim() || this.saving) return;
    const value: MaintenanceOrderRequestDto = {
      orderCode: this.form.orderCode.trim(),
      vehicleId: this.form.vehicleId,
      reportedIssue: this.form.reportedIssue.trim(),
      assignedTechnician: this.form.assignedTechnician.trim(),
      laborCost: Number(this.form.laborCost ?? 0),
      entryDate: new Date(this.entryDateInput).toISOString(),
    };
    this.saving = true;
    const request = this.editing
      ? this.api.updateOrder(this.editing.id, value)
      : this.api.createOrder(value);
    request.pipe(finalize(() => { this.saving = false; })).subscribe(() => {
      this.notifications.success(this.editing ? 'Orden actualizada.' : 'Orden registrada.');
      this.closeForm();
      this.load();
    });
  }

  changeStatus(order: MaintenanceOrderResponseDto, orderStatus: OrderStatus): void {
    if (orderStatus === order.orderStatus) return;
    this.statusUpdating = order.id;
    this.api.updateOrderStatus(order.id, { orderStatus })
      .pipe(finalize(() => { this.statusUpdating = null; }))
      .subscribe((updated) => {
        this.notifications.success('Estado de la orden actualizado.');
        this.orders = this.orders.map((item) => item.id === updated.id ? updated : item);
        if (this.orderStatusFilter && updated.orderStatus !== this.orderStatusFilter) this.load();
      });
  }

  toggleDetails(orderId: number): void {
    this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
    this.selectedPartId = 0;
    this.detailQuantity = 1;
  }

  addDetail(order: MaintenanceOrderResponseDto): void {
    if (!this.selectedPartId || this.detailQuantity < 1) return;
    this.api.addOrderDetail(order.id, { partServiceId: this.selectedPartId, quantity: Number(this.detailQuantity) })
      .subscribe((updated) => {
        this.replaceOrder(updated);
        this.notifications.success('Detalle agregado; el inventario fue actualizado.');
        this.selectedPartId = 0;
        this.detailQuantity = 1;
        this.api.getPartsServices({ status: 'A' }).subscribe((parts) => { this.activeParts = parts; });
      });
  }

  removeDetail(order: MaintenanceOrderResponseDto, detailId: number): void {
    this.api.removeOrderDetail(order.id, detailId).subscribe((updated) => {
      this.replaceOrder(updated);
      this.notifications.success('Detalle quitado; el inventario fue devuelto.');
      this.api.getPartsServices({ status: 'A' }).subscribe((parts) => { this.activeParts = parts; });
    });
  }

  requestAction(order: MaintenanceOrderResponseDto, action: 'delete' | 'restore'): void {
    this.pending = { order, action };
  }

  confirmAction(): void {
    if (!this.pending) return;
    const { order, action } = this.pending;
    const onSuccess = (): void => {
      this.notifications.success(action === 'delete' ? 'Orden desactivada.' : 'Orden restaurada.');
      this.pending = null;
      this.load();
    };
    if (action === 'delete') {
      this.api.deleteOrder(order.id).subscribe(onSuccess);
    } else {
      this.api.restoreOrder(order.id).subscribe(onSuccess);
    }
  }

  loadHistory(): void {
    if (!this.historyVehicleId) return;
    this.historyLoading = true;
    this.api.getVehicleHistory(this.historyVehicleId)
      .pipe(finalize(() => { this.historyLoading = false; }))
      .subscribe((orders) => { this.history = orders; });
  }

  exportHistory(format: 'pdf' | 'excel'): void {
    if (!this.historyVehicleId) return;
    this.exportingHistory = true;
    this.files.exportVehicleHistory(this.historyVehicleId, format)
      .pipe(finalize(() => { this.exportingHistory = false; }))
      .subscribe((blob) => downloadBlob(blob, `historial-vehiculo-${this.historyVehicleId}.${format === 'excel' ? 'xlsx' : 'pdf'}`));
  }

  statusLabel(status: OrderStatus): string {
    return status === 'EN_PROCESO' ? 'En proceso' : status === 'FINALIZADO' ? 'Finalizado' : 'Pendiente';
  }

  private replaceOrder(updated: MaintenanceOrderResponseDto): void {
    this.orders = this.orders.map((order) => order.id === updated.id ? updated : order);
  }

  private emptyForm(): MaintenanceOrderRequestDto {
    return {
      orderCode: '',
      vehicleId: 0,
      reportedIssue: '',
      assignedTechnician: '',
      laborCost: 0,
      entryDate: new Date().toISOString(),
    };
  }

  private localDateTime(date: Date): string {
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 16);
  }
}
