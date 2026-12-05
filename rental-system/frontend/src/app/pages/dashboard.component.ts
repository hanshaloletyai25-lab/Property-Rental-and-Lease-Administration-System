import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../core/resource.services';
import { DashboardSummary } from '../core/models';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, CurrencyPipe, StatusBadgeComponent],
  template: `
    <h3 class="page-title mb-3">Portfolio Dashboard</h3>
    @if (d) {
      <div class="row g-3 mb-4">
        @for (c of cards(); track c.label) {
          <div class="col-6 col-md-3">
            <div class="card card-stat h-100"><div class="card-body">
              <div class="text-muted small">{{ c.label }}</div>
              <div class="value" [class]="c.cls">{{ c.value }}</div>
            </div></div>
          </div>
        }
      </div>

      <div class="row g-4">
        <div class="col-lg-6">
          <div class="table-wrap p-3">
            <h5>Leases expiring in {{ d.expiryWindowDays }} days</h5>
            <table class="table table-sm align-middle mb-0">
              <thead><tr><th>Lease</th><th>Tenant</th><th>Unit</th><th>Ends</th><th>Days left</th></tr></thead>
              <tbody>
                @for (l of d.expiringLeases; track l.leaseId) {
                  <tr>
                    <td><a [routerLink]="['/leases', l.leaseId]">{{ l.leaseNumber }}</a></td>
                    <td>{{ l.tenant.fullName }}</td>
                    <td>{{ l.unit.unitNumber }}</td>
                    <td>{{ l.endDate | date: 'dd MMM yyyy' }}</td>
                    <td><span class="badge" [class]="daysLeft(l.endDate) <= 14 ? 'bg-danger' : 'bg-warning text-dark'">{{ daysLeft(l.endDate) }}</span></td>
                  </tr>
                } @empty { <tr><td colspan="5" class="text-muted">No leases expiring soon</td></tr> }
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="table-wrap p-3">
            <h5>Vacant units</h5>
            <table class="table table-sm align-middle mb-0">
              <thead><tr><th>Property</th><th>Unit</th><th>Bedrooms</th><th>Rent</th><th></th></tr></thead>
              <tbody>
                @for (u of d.vacantUnitList; track u.unitId) {
                  <tr>
                    <td>{{ u.property.propertyName }}</td><td>{{ u.unitNumber }}</td><td>{{ u.bedrooms }}</td>
                    <td>{{ u.monthlyRent | currency: 'INR' }}</td>
                    <td><a class="btn btn-sm btn-outline-primary" routerLink="/leases/new">Lease</a></td>
                  </tr>
                } @empty { <tr><td colspan="5" class="text-muted">No vacant units</td></tr> }
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-12">
          <div class="table-wrap p-3">
            <h5>Open maintenance requests</h5>
            <table class="table table-sm align-middle mb-0">
              <thead><tr><th>Date</th><th>Unit</th><th>Category</th><th>Description</th><th>Priority</th><th>Status</th></tr></thead>
              <tbody>
                @for (r of d.openRequestList; track r.requestId) {
                  <tr>
                    <td>{{ r.requestDate | date: 'dd MMM yyyy' }}</td><td>{{ r.unit.unitNumber }}</td>
                    <td>{{ r.issueCategory }}</td><td>{{ r.description }}</td>
                    <td><app-status-badge [value]="r.priority" /></td><td><app-status-badge [value]="r.status" /></td>
                  </tr>
                } @empty { <tr><td colspan="6" class="text-muted">No open requests</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    }`
})
export class DashboardComponent implements OnInit {
  private service = inject(DashboardService);
  d: DashboardSummary | null = null;

  ngOnInit(): void {
    this.service.summary(30).subscribe({ next: r => (this.d = r), error: () => undefined });
  }

  cards(): { label: string; value: number; cls: string }[] {
    const d = this.d!;
    return [
      { label: 'Properties', value: d.totalProperties, cls: '' },
      { label: 'Total units', value: d.totalUnits, cls: '' },
      { label: 'Occupied units', value: d.occupiedUnits, cls: 'text-success' },
      { label: 'Vacant units', value: d.vacantUnits, cls: 'text-danger' },
      { label: 'Active leases', value: d.activeLeases, cls: '' },
      { label: 'Expiring soon (' + d.expiryWindowDays + 'd)', value: d.expiringSoonCount, cls: 'text-warning' },
      { label: 'Open requests', value: d.openRequests, cls: 'text-info' }
    ];
  }

  daysLeft(end: string): number {
    return Math.ceil((new Date(end).getTime() - Date.now()) / 86400000);
  }
}
