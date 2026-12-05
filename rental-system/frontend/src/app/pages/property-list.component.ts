import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PropertyService } from '../core/resource.services';
import { Property } from '../core/models';
import { ConfirmService } from '../core/confirm.service';
import { NotificationService } from '../core/notification.service';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="page-title m-0">Properties</h3>
      <a class="btn btn-primary" routerLink="/properties/new">+ Add property</a>
    </div>
    <input class="form-control mb-3" placeholder="Search by code, name, city or manager" [(ngModel)]="q" (ngModelChange)="load()">
    <div class="table-wrap">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>City</th><th>Manager</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (p of items; track p.propertyId) {
            <tr>
              <td>{{ p.propertyCode }}</td><td>{{ p.propertyName }}</td><td>{{ p.propertyType }}</td>
              <td>{{ p.city }}</td><td>{{ p.managerName }}</td>
              <td><app-status-badge [value]="p.active ? 'Active' : 'Inactive'" /></td>
              <td class="text-end">
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/properties', p.propertyId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="remove(p)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="7" class="text-center text-muted py-4">No properties found</td></tr> }
        </tbody>
      </table>
    </div>`
})
export class PropertyListComponent implements OnInit {
  private service = inject(PropertyService);
  private confirm = inject(ConfirmService);
  private notify = inject(NotificationService);
  items: Property[] = [];
  q = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.service.list({ q: this.q }).subscribe({ next: r => (this.items = r), error: () => undefined });
  }

  async remove(p: Property): Promise<void> {
    const ok = await this.confirm.ask(`Delete ${p.propertyName}? If it has units it will be deactivated instead.`, 'Delete');
    if (!ok) return;
    this.service.remove(p.propertyId!).subscribe({
      next: r => { this.notify.success(r.message); this.load(); },
      error: () => undefined
    });
  }
}
