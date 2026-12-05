import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { PropertyListComponent } from './pages/property-list.component';
import { PropertyFormComponent } from './pages/property-form.component';
import { UnitListComponent } from './pages/unit-list.component';
import { UnitFormComponent } from './pages/unit-form.component';
import { TenantListComponent } from './pages/tenant-list.component';
import { TenantFormComponent } from './pages/tenant-form.component';
import { TenantDetailComponent } from './pages/tenant-detail.component';
import { LeaseListComponent } from './pages/lease-list.component';
import { LeaseFormComponent } from './pages/lease-form.component';
import { LeaseDetailComponent } from './pages/lease-detail.component';
import { MaintenanceListComponent } from './pages/maintenance-list.component';
import { MaintenanceFormComponent } from './pages/maintenance-form.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'properties', component: PropertyListComponent },
  { path: 'properties/new', component: PropertyFormComponent },
  { path: 'properties/:id/edit', component: PropertyFormComponent },
  { path: 'units', component: UnitListComponent },
  { path: 'units/new', component: UnitFormComponent },
  { path: 'units/:id/edit', component: UnitFormComponent },
  { path: 'tenants', component: TenantListComponent },
  { path: 'tenants/new', component: TenantFormComponent },
  { path: 'tenants/:id', component: TenantDetailComponent },
  { path: 'tenants/:id/edit', component: TenantFormComponent },
  { path: 'leases', component: LeaseListComponent },
  { path: 'leases/new', component: LeaseFormComponent },
  { path: 'leases/:id', component: LeaseDetailComponent },
  { path: 'leases/:id/edit', component: LeaseFormComponent },
  { path: 'maintenance', component: MaintenanceListComponent },
  { path: 'maintenance/new', component: MaintenanceFormComponent },
  { path: 'maintenance/:id/edit', component: MaintenanceFormComponent },
  { path: '**', redirectTo: 'dashboard' }
];
