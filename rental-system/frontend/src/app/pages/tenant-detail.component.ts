import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LeaseService, TenantService } from '../core/resource.services';
import { Lease, Tenant } from '../core/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-tenant-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, CurrencyPipe, StatusBadgeComponent],
  template: `
    @if (tenant) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3 class="page-title m-0">{{ tenant.fullName }} <small class="text-muted">{{ tenant.tenantCode }}</small></h3>
        <div>
          <a class="btn btn-outline-primary me-2" [routerLink]="['/tenants', tenant.tenantId, 'edit']">Edit</a>
          <a class="btn btn-outline-secondary" routerLink="/tenants">Back</a>
        </div>
      </div>
      <div class="form-card mb-4">
        <dl class="row mb-0">
          <dt class="col-sm-3">Phone</dt><dd class="col-sm-9">{{ tenant.phone }}</dd>
          <dt class="col-sm-3">Email</dt><dd class="col-sm-9">{{ tenant.email }}</dd>
          <dt class="col-sm-3">Current address</dt><dd class="col-sm-9">{{ tenant.currentAddress }}</dd>
        </dl>
      </div>
      <h5>Lease history</h5>
      <div class="table-wrap">
        <table class="table align-middle mb-0">
          <thead><tr><th>Lease</th><th>Property / unit</th><th>Period</th><th>Rent</th><th>Status</th></tr></thead>
          <tbody>
            @for (l of leases; track l.leaseId) {
              <tr>
                <td><a [routerLink]="['/leases', l.leaseId]">{{ l.leaseNumber }}</a></td>
                <td>{{ l.unit.property?.propertyName }} / {{ l.unit.unitNumber }}</td>
                <td>{{ l.startDate | date: 'dd MMM yyyy' }} - {{ l.endDate | date: 'dd MMM yyyy' }}</td>
                <td>{{ l.monthlyRent | currency: 'INR' }}</td>
                <td><app-status-badge [value]="l.leaseStatus" /></td>
              </tr>
            } @empty { <tr><td colspan="5" class="text-muted text-center py-3">No leases yet</td></tr> }
          </tbody>
        </table>
      </div>
    }`
})
export class TenantDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private tenantService = inject(TenantService);
  private leaseService = inject(LeaseService);
  tenant: Tenant | null = null;
  leases: Lease[] = [];

  ngOnInit(): void {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.tenantService.get(id).subscribe({ next: t => (this.tenant = t), error: () => undefined });
    this.leaseService.list({ tenantId: id }).subscribe({ next: r => (this.leases = r), error: () => undefined });
  }
}
