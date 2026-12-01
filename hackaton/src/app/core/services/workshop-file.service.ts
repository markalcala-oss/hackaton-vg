import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ImportResultDto } from '../models/import-result.model';
import { OrderExportFilters } from '../models/workshop.model';

export type ImportKind = 'customers' | 'vehicles' | 'parts-services';
export type ExportFormat = 'pdf' | 'excel';

@Injectable({ providedIn: 'root' })
export class WorkshopFileService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/files`;

  import(kind: ImportKind, file: File): Observable<ImportResultDto> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<ImportResultDto>(`${this.url}/import/${kind}`, body);
  }

  exportOrders(format: ExportFormat, filters: OrderExportFilters = {}): Observable<Blob> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.orderStatus) params = params.set('orderStatus', filters.orderStatus);
    if (filters.vehicleId !== undefined) params = params.set('vehicleId', filters.vehicleId);
    return this.http.get(`${this.url}/export/orders/${format}`, { params, responseType: 'blob' });
  }

  exportVehicleHistory(vehicleId: number, format: ExportFormat): Observable<Blob> {
    return this.http.get(`${this.url}/export/vehicles/${vehicleId}/history/${format}`, {
      responseType: 'blob',
    });
  }
}
