import { RecordStatus } from './record-status.type';

export type OrderStatus = 'PENDIENTE' | 'EN_PROCESO' | 'FINALIZADO';
export type PartServiceType = 'REPUESTO' | 'SERVICIO';

export interface CustomerRequestDto {
  documentNumber: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface CustomerResponseDto extends CustomerRequestDto {
  id: number;
  status: RecordStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehicleRequestDto {
  plate: string;
  brand: string;
  model: string;
  year: number;
  color?: string;
  customerId: number;
}

export interface VehicleResponseDto extends Omit<VehicleRequestDto, 'customerId'> {
  id: number;
  customer: CustomerResponseDto;
  status: RecordStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface PartServiceRequestDto {
  code: string;
  name: string;
  description?: string;
  type: PartServiceType;
  unitCost: number;
  stock?: number;
  minStock?: number;
}

export interface PartServiceResponseDto extends PartServiceRequestDto {
  id: number;
  status: RecordStatus;
  lowStockAlert: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderDetailRequestDto {
  partServiceId: number;
  quantity: number;
}

export interface OrderDetailResponseDto {
  id: number;
  partServiceId: number;
  code: string;
  name: string;
  type: PartServiceType;
  quantity: number;
  unitCost: number;
  subtotal: number;
}

export interface MaintenanceOrderRequestDto {
  orderCode: string;
  vehicleId: number;
  reportedIssue: string;
  assignedTechnician: string;
  orderStatus?: OrderStatus;
  laborCost?: number;
  entryDate: string;
  finishDate?: string;
  details?: OrderDetailRequestDto[];
}

export interface MaintenanceOrderResponseDto {
  id: number;
  orderCode: string;
  vehicle: VehicleResponseDto;
  reportedIssue: string;
  assignedTechnician: string;
  orderStatus: OrderStatus;
  laborCost: number;
  totalCost: number;
  entryDate: string;
  finishDate?: string;
  details: OrderDetailResponseDto[];
  status: RecordStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderStatusRequestDto {
  orderStatus: OrderStatus;
}

export interface CustomerFilters {
  status?: RecordStatus;
}

export interface VehicleFilters {
  status?: RecordStatus;
  customerId?: number;
}

export interface PartServiceFilters {
  status?: RecordStatus;
  type?: PartServiceType;
  lowStockOnly?: boolean;
}

export interface MaintenanceOrderFilters {
  status?: RecordStatus;
  orderStatus?: OrderStatus;
  vehicleId?: number;
}

export interface OrderExportFilters extends MaintenanceOrderFilters {}
