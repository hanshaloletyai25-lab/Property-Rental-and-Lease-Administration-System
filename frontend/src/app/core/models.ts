export interface Property {
  propertyId?: number;
  propertyCode: string;
  propertyName: string;
  propertyType: string;
  address: string;
  city: string;
  managerName: string;
  active: boolean;
}

export interface RentalUnit {
  unitId?: number;
  property: Partial<Property>;
  unitNumber: string;
  floor: number;
  bedrooms: number;
  monthlyRent: number;
  unitStatus?: string;
}

export interface Tenant {
  tenantId?: number;
  tenantCode: string;
  fullName: string;
  phone: string;
  email: string;
  currentAddress: string;
}

export interface Lease {
  leaseId?: number;
  leaseNumber: string;
  unit: Partial<RentalUnit>;
  tenant: Partial<Tenant>;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  leaseStatus?: string;
}

export interface MaintenanceRequest {
  requestId?: number;
  unit: Partial<RentalUnit>;
  tenant: Partial<Tenant>;
  requestDate: string;
  issueCategory: string;
  description: string;
  priority: string;
  status?: string;
  resolutionNotes?: string | null;
}

export interface DashboardSummary {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  activeLeases: number;
  expiringSoonCount: number;
  expiryWindowDays: number;
  openRequests: number;
  vacantUnitList: RentalUnit[];
  expiringLeases: Lease[];
  openRequestList: MaintenanceRequest[];
}

export const MAINTENANCE_FLOW = ['Open', 'Assigned', 'In Progress', 'Resolved'];
