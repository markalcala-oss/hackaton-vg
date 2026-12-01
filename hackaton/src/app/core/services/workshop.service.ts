import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CustomerFilters,
  CustomerRequestDto,
  CustomerResponseDto,
  MaintenanceOrderFilters,
  MaintenanceOrderRequestDto,
  MaintenanceOrderResponseDto,
  OrderDetailRequestDto,
  OrderStatusRequestDto,
  PartServiceFilters,
  PartServiceRequestDto,
  PartServiceResponseDto,
  VehicleFilters,
  VehicleRequestDto,
  VehicleResponseDto,
} from '../models/workshop.model';

@Injectable({ providedIn: 'root' })
export class WorkshopService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getCustomers(filters: CustomerFilters = {}): Observable<CustomerResponseDto[]> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    return this.http.get<CustomerResponseDto[]>(`${this.baseUrl}/customers`, { params });
  }

  getCustomer(id: number): Observable<CustomerResponseDto> {
    return this.http.get<CustomerResponseDto>(`${this.baseUrl}/customers/${id}`);
  }

  createCustomer(value: CustomerRequestDto): Observable<CustomerResponseDto> {
    return this.http.post<CustomerResponseDto>(`${this.baseUrl}/customers`, value);
  }

  updateCustomer(id: number, value: CustomerRequestDto): Observable<CustomerResponseDto> {
    return this.http.put<CustomerResponseDto>(`${this.baseUrl}/customers/${id}`, value);
  }

  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/customers/${id}`);
  }

  restoreCustomer(id: number): Observable<CustomerResponseDto> {
    return this.http.patch<CustomerResponseDto>(`${this.baseUrl}/customers/${id}/restore`, null);
  }

  getVehicles(filters: VehicleFilters = {}): Observable<VehicleResponseDto[]> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.customerId !== undefined) params = params.set('customerId', filters.customerId);
    return this.http.get<VehicleResponseDto[]>(`${this.baseUrl}/vehicles`, { params });
  }

  getVehicle(id: number): Observable<VehicleResponseDto> {
    return this.http.get<VehicleResponseDto>(`${this.baseUrl}/vehicles/${id}`);
  }

  createVehicle(value: VehicleRequestDto): Observable<VehicleResponseDto> {
    return this.http.post<VehicleResponseDto>(`${this.baseUrl}/vehicles`, value);
  }

  updateVehicle(id: number, value: VehicleRequestDto): Observable<VehicleResponseDto> {
    return this.http.put<VehicleResponseDto>(`${this.baseUrl}/vehicles/${id}`, value);
  }

  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/vehicles/${id}`);
  }

  restoreVehicle(id: number): Observable<VehicleResponseDto> {
    return this.http.patch<VehicleResponseDto>(`${this.baseUrl}/vehicles/${id}/restore`, null);
  }

  getPartsServices(filters: PartServiceFilters = {}): Observable<PartServiceResponseDto[]> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.type) params = params.set('type', filters.type);
    if (filters.lowStockOnly !== undefined) params = params.set('lowStockOnly', filters.lowStockOnly);
    return this.http.get<PartServiceResponseDto[]>(`${this.baseUrl}/parts-services`, { params });
  }

  getPartService(id: number): Observable<PartServiceResponseDto> {
    return this.http.get<PartServiceResponseDto>(`${this.baseUrl}/parts-services/${id}`);
  }

  createPartService(value: PartServiceRequestDto): Observable<PartServiceResponseDto> {
    return this.http.post<PartServiceResponseDto>(`${this.baseUrl}/parts-services`, value);
  }

  updatePartService(id: number, value: PartServiceRequestDto): Observable<PartServiceResponseDto> {
    return this.http.put<PartServiceResponseDto>(`${this.baseUrl}/parts-services/${id}`, value);
  }

  deletePartService(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/parts-services/${id}`);
  }

  restorePartService(id: number): Observable<PartServiceResponseDto> {
    return this.http.patch<PartServiceResponseDto>(`${this.baseUrl}/parts-services/${id}/restore`, null);
  }

  getOrders(filters: MaintenanceOrderFilters = {}): Observable<MaintenanceOrderResponseDto[]> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.orderStatus) params = params.set('orderStatus', filters.orderStatus);
    if (filters.vehicleId !== undefined) params = params.set('vehicleId', filters.vehicleId);
    return this.http.get<MaintenanceOrderResponseDto[]>(`${this.baseUrl}/maintenance-orders`, { params });
  }

  getOrder(id: number): Observable<MaintenanceOrderResponseDto> {
    return this.http.get<MaintenanceOrderResponseDto>(`${this.baseUrl}/maintenance-orders/${id}`);
  }

  getVehicleHistory(vehicleId: number): Observable<MaintenanceOrderResponseDto[]> {
    return this.http.get<MaintenanceOrderResponseDto[]>(
      `${this.baseUrl}/maintenance-orders/vehicle/${vehicleId}/history`,
    );
  }

  createOrder(value: MaintenanceOrderRequestDto): Observable<MaintenanceOrderResponseDto> {
    return this.http.post<MaintenanceOrderResponseDto>(`${this.baseUrl}/maintenance-orders`, value);
  }

  updateOrder(id: number, value: MaintenanceOrderRequestDto): Observable<MaintenanceOrderResponseDto> {
    return this.http.put<MaintenanceOrderResponseDto>(`${this.baseUrl}/maintenance-orders/${id}`, value);
  }

  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/maintenance-orders/${id}`);
  }

  restoreOrder(id: number): Observable<MaintenanceOrderResponseDto> {
    return this.http.patch<MaintenanceOrderResponseDto>(`${this.baseUrl}/maintenance-orders/${id}/restore`, null);
  }

  updateOrderStatus(id: number, value: OrderStatusRequestDto): Observable<MaintenanceOrderResponseDto> {
    return this.http.patch<MaintenanceOrderResponseDto>(
      `${this.baseUrl}/maintenance-orders/${id}/order-status`,
      value,
    );
  }

  addOrderDetail(id: number, value: OrderDetailRequestDto): Observable<MaintenanceOrderResponseDto> {
    return this.http.post<MaintenanceOrderResponseDto>(
      `${this.baseUrl}/maintenance-orders/${id}/details`,
      value,
    );
  }

  removeOrderDetail(id: number, detailId: number): Observable<MaintenanceOrderResponseDto> {
    return this.http.delete<MaintenanceOrderResponseDto>(
      `${this.baseUrl}/maintenance-orders/${id}/details/${detailId}`,
    );
  }
}
