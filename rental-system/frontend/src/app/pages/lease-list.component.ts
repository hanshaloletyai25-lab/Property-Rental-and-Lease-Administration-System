import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LeaseService } from '../core/resource.services';
import { Lease } from '../core/models';
import { ConfirmService } from '../core/confirm.service';
import { NotificationService } from '../core/notification.service';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-lease-list',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, CurrencyPipe, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="page-title m-0">Leases</h3>
      <a class="btn btn-primary" routerLink="/leases/new">+ New lease</a>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-8"><input class="form-control" placeholder="Search by lease no., tenant, unit or property" [(ngModel)]="q" (ngModelChange)="load()"></div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="status" (ngModelChange)="load()">
          <option value="">All statuses</option><option>Active</option><option>Expired</option><option>Terminated</option>
        </select>
      </div>
    </div>
    <div class="table-wrap">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Lease no.</th><th>Tenant</th><th>Property / unit</th><th>Start</th><th>End</th><th>Rent</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (l of items; track l.leaseId) {
            <tr>
              <td><a [routerLink]="['/leases', l.leaseId]">{{ l.leaseNumber }}</a></td>
              <td>{{ l.tenant.fullName }}</td>
              <td>{{ l.unit.property?.propertyName }} / {{ l.unit.unitNumber }}</td>
              <td>{{ l.startDate | date: 'dd MMM yyyy' }}</td><td>{{ l.endDate | date: 'dd MMM yyyy' }}</td>
              <td>{{ l.monthlyRent | currency: 'INR' }}</td>
              <td><app-status-badge [value]="l.leaseStatus" /></td>
              <td class="text-end">
                <a class="btn btn-sm btn-outline-secondary me-1" [routerLink]="['/leases', l.leaseId]">Details</a>
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/leases', l.leaseId, 'edit']">Edit</a>
                @if (l.leaseStatus !== 'Terminated') {
                  <button class="btn btn-sm btn-outline-danger" (click)="terminate(l)">Terminate</button>
                }
              </td>
            </tr>
          } @empty { <tr><td colspan="8" class="text-center text-muted py-4">No leases found</td></tr> }
        </tbody>
      </table>
    </div>`
})
export class LeaseListComponent implements OnInit {
  private service = inject(LeaseService);
  private confirm = inject(ConfirmService);
  private notify = inject(NotificationService);
  items: Lease[] = [];
  q = '';
  status = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.service.list({ q: this.q, status: this.status }).subscribe({ next: r => (this.items = r), error: () => undefined });
  }

  async terminate(l: Lease): Promise<void> {
    if (!(await this.confirm.ask(`Terminate lease ${l.leaseNumber}? The unit will become vacant.`, 'Terminate'))) return;
    this.service.terminate(l.leaseId!).subscribe({
      next: () => { this.notify.success('Lease terminated'); this.load(); },
      error: () => undefined
    });
  }
}
