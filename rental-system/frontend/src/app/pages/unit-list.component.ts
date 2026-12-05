import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UnitService } from '../core/resource.services';
import { RentalUnit } from '../core/models';
import { ConfirmService } from '../core/confirm.service';
import { NotificationService } from '../core/notification.service';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-unit-list',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="page-title m-0">Rental units</h3>
      <a class="btn btn-primary" routerLink="/units/new">+ Add unit</a>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-8"><input class="form-control" placeholder="Search by unit number or property" [(ngModel)]="q" (ngModelChange)="load()"></div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="status" (ngModelChange)="load()">
          <option value="">All statuses</option><option>Vacant</option><option>Occupied</option>
        </select>
      </div>
    </div>
    <div class="table-wrap">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Property</th><th>Unit</th><th>Floor</th><th>Bedrooms</th><th>Rent / month</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (u of items; track u.unitId) {
            <tr>
              <td>{{ u.property.propertyName }}</td><td>{{ u.unitNumber }}</td><td>{{ u.floor }}</td><td>{{ u.bedrooms }}</td>
              <td>{{ u.monthlyRent | currency: 'INR' }}</td>
              <td><app-status-badge [value]="u.unitStatus" /></td>
              <td class="text-end">
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/units', u.unitId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="remove(u)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="7" class="text-center text-muted py-4">No units found</td></tr> }
        </tbody>
      </table>
    </div>`
})
export class UnitListComponent implements OnInit {
  private service = inject(UnitService);
  private confirm = inject(ConfirmService);
  private notify = inject(NotificationService);
  items: RentalUnit[] = [];
  q = '';
  status = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.service.list({ q: this.q, status: this.status }).subscribe({ next: r => (this.items = r), error: () => undefined });
  }

  async remove(u: RentalUnit): Promise<void> {
    if (!(await this.confirm.ask(`Delete unit ${u.unitNumber}? Units with lease history cannot be deleted.`, 'Delete'))) return;
    this.service.remove(u.unitId!).subscribe({
      next: r => { this.notify.success(r.message); this.load(); },
      error: () => undefined
    });
  }
}
