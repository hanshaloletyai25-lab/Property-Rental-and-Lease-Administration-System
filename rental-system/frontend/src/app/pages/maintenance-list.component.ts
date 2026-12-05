import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MaintenanceService } from '../core/resource.services';
import { MAINTENANCE_FLOW, MaintenanceRequest } from '../core/models';
import { ConfirmService } from '../core/confirm.service';
import { NotificationService } from '../core/notification.service';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-maintenance-list',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="page-title m-0">Maintenance request queue</h3>
      <a class="btn btn-primary" routerLink="/maintenance/new">+ Log request</a>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-6"><input class="form-control" placeholder="Search by unit, tenant, category or description" [(ngModel)]="q" (ngModelChange)="load()"></div>
      <div class="col-md-3">
        <select class="form-select" [(ngModel)]="status" (ngModelChange)="load()">
          <option value="">All statuses</option><option>Open</option><option>Assigned</option><option>In Progress</option><option>Resolved</option>
        </select>
      </div>
      <div class="col-md-3">
        <select class="form-select" [(ngModel)]="priority" (ngModelChange)="load()">
          <option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option>
        </select>
      </div>
    </div>
    <div class="table-wrap">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Date</th><th>Unit</th><th>Tenant</th><th>Category</th><th>Description</th><th>Priority</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (r of items; track r.requestId) {
            <tr>
              <td>{{ r.requestDate | date: 'dd MMM yyyy' }}</td>
              <td>{{ r.unit.property?.propertyName }} / {{ r.unit.unitNumber }}</td>
              <td>{{ r.tenant.fullName }}</td><td>{{ r.issueCategory }}</td><td>{{ r.description }}</td>
              <td><app-status-badge [value]="r.priority" /></td><td><app-status-badge [value]="r.status" /></td>
              <td class="text-end text-nowrap">
                @if (next(r); as n) {
                  <button class="btn btn-sm btn-success me-1" (click)="advance(r, n)">&rarr; {{ n }}</button>
                }
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/maintenance', r.requestId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="remove(r)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="8" class="text-center text-muted py-4">No maintenance requests found</td></tr> }
        </tbody>
      </table>
    </div>`
})
export class MaintenanceListComponent implements OnInit {
  private service = inject(MaintenanceService);
  private confirm = inject(ConfirmService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  items: MaintenanceRequest[] = [];
  q = '';
  status = '';
  priority = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.service.list({ q: this.q, status: this.status, priority: this.priority })
      .subscribe({ next: r => (this.items = r), error: () => undefined });
  }

  next(r: MaintenanceRequest): string | null {
    const i = MAINTENANCE_FLOW.indexOf(r.status ?? 'Open');
    return i >= 0 && i < MAINTENANCE_FLOW.length - 1 ? MAINTENANCE_FLOW[i + 1] : null;
  }

  advance(r: MaintenanceRequest, nextStatus: string): void {
    if (nextStatus === 'Resolved') {            // resolution notes are mandatory, so use the form
      this.router.navigate(['/maintenance', r.requestId, 'edit']);
      return;
    }
    this.service.update(r.requestId!, { ...r, status: nextStatus }).subscribe({
      next: () => { this.notify.success('Request moved to ' + nextStatus); this.load(); },
      error: () => undefined
    });
  }

  async remove(r: MaintenanceRequest): Promise<void> {
    if (!(await this.confirm.ask('Delete this request? Only Open requests can be deleted.', 'Delete'))) return;
    this.service.remove(r.requestId!).subscribe({
      next: m => { this.notify.success(m.message); this.load(); },
      error: () => undefined
    });
  }
}
