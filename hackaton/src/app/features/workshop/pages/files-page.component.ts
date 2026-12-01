import { Component } from '@angular/core';
import { finalize } from 'rxjs';
import { ImportKind, WorkshopFileService } from '../../../core/services/workshop-file.service';
import { ImportResultDto } from '../../../core/models/import-result.model';
import { MaintenanceOrderFilters, OrderStatus, VehicleResponseDto } from '../../../core/models/workshop.model';
import { RecordStatus } from '../../../core/models/record-status.type';
import { NotificationService } from '../../../core/services/notification.service';
import { WorkshopService } from '../../../core/services/workshop.service';
import { downloadBlob } from '../../../shared/utils/file-download.util';

interface ImportCard {
  kind: ImportKind;
  title: string;
  description: string;
  headers: string;
  file: File | null;
  loading: boolean;
  result: ImportResultDto | null;
}

@Component({
  selector: 'app-files-page',
  standalone: false,
  template: `
    <section class="page">
      <header class="page-heading">
        <div><span class="eyebrow">Datos del taller</span><h1>Importación y exportación</h1><p class="subtitle">Carga catálogos desde CSV/XLSX y descarga órdenes o historiales en PDF y Excel.</p></div>
      </header>
      <section class="panel">
        <div class="section-title"><div><span class="eyebrow">Carga masiva</span><h2>Importar archivos</h2></div><span class="format-note">Formatos admitidos: .csv, .xlsx</span></div>
        <div class="import-grid">
          <article class="import-card" *ngFor="let card of imports">
            <h3>{{ card.title }}</h3><p>{{ card.description }}</p>
            <div class="help-box"><strong>Encabezados</strong><code>{{ card.headers }}</code><small>La columna <code>status</code> es opcional; usa A (activo) o I (inactivo).</small></div>
            <label class="field">Archivo
              <input type="file" accept=".csv,.xlsx" (change)="selectFile(card, $event)" />
            </label>
            <small class="field-error" *ngIf="fileErrors[card.kind]">{{ fileErrors[card.kind] }}</small>
            <div class="import-actions">
              <span class="selected-file">{{ card.file?.name || 'Ningún archivo seleccionado' }}</span>
              <button class="button button-primary" type="button" [disabled]="!card.file || card.loading" (click)="importFile(card)">{{ card.loading ? 'Importando…' : 'Importar' }}</button>
            </div>
            <div *ngIf="card.result as result" class="import-result">
              <div class="result-summary">
                <div class="result-stat"><strong>{{ result.totalProcessed }}</strong><span>Procesadas</span></div>
                <div class="result-stat"><strong>{{ result.successful }}</strong><span>Importadas</span></div>
                <div class="result-stat"><strong>{{ result.failed }}</strong><span>Con error</span></div>
              </div>
              <ul *ngIf="result.errors.length" class="error-list"><li *ngFor="let error of result.errors">Fila {{ error.row }}: {{ error.detail }}</li></ul>
            </div>
          </article>
        </div>
      </section>
      <section class="panel export-panel">
        <div class="section-title"><div><span class="eyebrow">Reportes</span><h2>Exportar órdenes</h2><p class="subtitle">Aplica filtros opcionales antes de generar el archivo.</p></div></div>
        <div class="toolbar">
          <label class="field">Registro
            <select class="control" [(ngModel)]="statusFilter"><option value="">Todos</option><option value="A">Activos</option><option value="I">Inactivos</option></select>
          </label>
          <label class="field">Estado de orden
            <select class="control" [(ngModel)]="orderStatusFilter"><option value="">Todos</option><option value="PENDIENTE">Pendiente</option><option value="EN_PROCESO">En proceso</option><option value="FINALIZADO">Finalizado</option></select>
          </label>
          <label class="field">Vehículo
            <select class="control" [(ngModel)]="vehicleFilter"><option [ngValue]="''">Todos</option><option *ngFor="let vehicle of vehicles" [ngValue]="vehicle.id">{{ vehicle.plate }} · {{ vehicle.brand }} {{ vehicle.model }}</option></select>
          </label>
          <button class="button button-secondary" type="button" [disabled]="exporting" (click)="exportOrders('pdf')">Descargar PDF</button>
          <button class="button button-secondary" type="button" [disabled]="exporting" (click)="exportOrders('excel')">Descargar Excel</button>
        </div>
      </section>
    </section>
  `,
  styles: [`
    .section-title { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
    .section-title h2 { margin: 6px 0; }
    .format-note, .selected-file { color: var(--color-muted); font-size: .82rem; }
    .import-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .import-card { min-width: 0; padding: 18px; border: 1px solid var(--color-border); border-radius: 12px; }
    .import-card h3 { margin-bottom: 7px; }
    .import-card > p { min-height: 44px; color: var(--color-muted); font-size: .88rem; line-height: 1.5; }
    .help-box { display: grid; gap: 6px; min-height: 120px; }
    .help-box code { overflow-wrap: anywhere; color: #233fa3; font-size: .78rem; }
    .help-box small { color: var(--color-muted); }
    .import-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; }
    .selected-file { max-width: 55%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .import-result { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--color-border); }
    .result-summary { gap: 6px; }
    .result-stat { min-width: 65px; padding: 10px; }
    .result-stat strong { font-size: 1.1rem; }
    .export-panel { margin-top: 22px; }
    .export-panel .toolbar { align-items: end; }
    @media (max-width: 900px) { .import-grid { grid-template-columns: 1fr; } .import-card > p, .help-box { min-height: 0; } }
    @media (max-width: 700px) { .section-title { flex-direction: column; } }
  `],
})
export class FilesPageComponent {
  readonly imports: ImportCard[] = [
    {
      kind: 'customers',
      title: 'Clientes',
      description: 'Registra propietarios y sus datos de contacto.',
      headers: 'documentNumber,firstName,lastName,phone,email,address',
      file: null,
      loading: false,
      result: null,
    },
    {
      kind: 'vehicles',
      title: 'Vehículos',
      description: 'Asocia placa, datos del vehículo y customerId del propietario.',
      headers: 'plate,brand,model,year,color,customerId',
      file: null,
      loading: false,
      result: null,
    },
    {
      kind: 'parts-services',
      title: 'Repuestos y servicios',
      description: 'Carga el catálogo, precios y datos de inventario.',
      headers: 'code,name,description,type,unitCost,stock,minStock',
      file: null,
      loading: false,
      result: null,
    },
  ];
  fileErrors: Partial<Record<ImportKind, string>> = {};
  vehicles: VehicleResponseDto[] = [];
  statusFilter: '' | RecordStatus = '';
  orderStatusFilter: '' | OrderStatus = '';
  vehicleFilter: '' | number = '';
  exporting = false;

  constructor(
    private readonly files: WorkshopFileService,
    private readonly api: WorkshopService,
    private readonly notifications: NotificationService,
  ) {
    this.api.getVehicles().subscribe((vehicles) => { this.vehicles = vehicles; });
  }

  selectFile(card: ImportCard, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    const extension = file?.name.split('.').pop()?.toLowerCase();
    this.fileErrors[card.kind] = file && extension !== 'csv' && extension !== 'xlsx'
      ? 'Formato inválido. Selecciona un archivo .csv o .xlsx.'
      : '';
    card.file = this.fileErrors[card.kind] ? null : file;
    card.result = null;
  }

  importFile(card: ImportCard): void {
    if (!card.file || card.loading) return;
    card.loading = true;
    this.files.import(card.kind, card.file).pipe(finalize(() => { card.loading = false; }))
      .subscribe((result) => {
        card.result = result;
        this.notifications.success(
          `Importación procesada: ${result.successful} registro(s) importado(s), ${result.failed} error(es).`,
        );
      });
  }

  exportOrders(format: 'pdf' | 'excel'): void {
    const filters: MaintenanceOrderFilters = {
      status: this.statusFilter || undefined,
      orderStatus: this.orderStatusFilter || undefined,
      vehicleId: this.vehicleFilter === '' ? undefined : this.vehicleFilter,
    };
    this.exporting = true;
    this.files.exportOrders(format, filters).pipe(finalize(() => { this.exporting = false; }))
      .subscribe((blob) => downloadBlob(blob, `ordenes-mantenimiento.${format === 'excel' ? 'xlsx' : 'pdf'}`));
  }
}
