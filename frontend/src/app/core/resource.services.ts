import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, Params } from './api.service';
import { DashboardSummary, Lease, MaintenanceRequest, Property, RentalUnit, Tenant } from './models';

export interface MessageResponse { message: string; }

/** Typed CRUD methods shared by every resource. */
export class ResourceService<T> {
  constructor(protected api: ApiService, protected resource: string) {}

  list(params: Params = {}): Observable<T[]> { return this.api.get<T[]>(this.resource, params); }
  get(id: number): Observable<T> { return this.api.get<T>(`${this.resource}/${id}`); }
  create(item: T): Observable<T> { return this.api.post<T>(this.resource, item); }
  update(id: number, item: T): Observable<T> { return this.api.put<T>(`${this.resource}/${id}`, item); }
  remove(id: number): Observable<MessageResponse> { return this.api.delete<MessageResponse>(`${this.resource}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class PropertyService extends ResourceService<Property> {
  constructor(api: ApiService) { super(api, 'properties'); }
}

@Injectable({ providedIn: 'root' })
export class UnitService extends ResourceService<RentalUnit> {
  constructor(api: ApiService) { super(api, 'units'); }
}

@Injectable({ providedIn: 'root' })
export class TenantService extends ResourceService<Tenant> {
  constructor(api: ApiService) { super(api, 'tenants'); }
}

@Injectable({ providedIn: 'root' })
export class LeaseService extends ResourceService<Lease> {
  constructor(api: ApiService) { super(api, 'leases'); }

  /** DELETE on a lease terminates it and returns the updated lease. */
  terminate(id: number): Observable<Lease> { return this.api.delete<Lease>(`leases/${id}`); }

  renew(id: number, newEndDate: string, monthlyRent?: number | null): Observable<Lease> {
    return this.api.post<Lease>(`leases/${id}/renew`, { newEndDate, monthlyRent: monthlyRent ?? null });
  }
}

@Injectable({ providedIn: 'root' })
export class MaintenanceService extends ResourceService<MaintenanceRequest> {
  constructor(api: ApiService) { super(api, 'maintenance-requests'); }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private api: ApiService) {}
  summary(days = 30): Observable<DashboardSummary> { return this.api.get<DashboardSummary>('dashboard', { days }); }
}
