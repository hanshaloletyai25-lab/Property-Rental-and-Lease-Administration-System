import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TenantService } from '../core/resource.services';
import { Tenant } from '../core/models';
import { ConfirmService } from '../core/confirm.service';
import { NotificationService } from '../core/notification.service';

@Component({
  selector: 'app-tenant-list',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="page-title m-0">Tenant directory</h3>
      <a class="btn btn-primary" routerLink="/tenants/new">+ Register tenant</a>
    </div>
    <input class="form-control mb-3" placeholder="Search by code, name, email or phone" [(ngModel)]="q" (ngModelChange)="load()">
    <div class="table-wrap">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>Email</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (t of items; track t.tenantId) {
            <tr>
              <td>{{ t.tenantCode }}</td>
              <td><a [routerLink]="['/tenants', t.tenantId]">{{ t.fullName }}</a></td>
              <td>{{ t.phone }}</td><td>{{ t.email }}</td>
              <td class="text-end">
                <a class="btn btn-sm btn-outline-secondary me-1" [routerLink]="['/tenants', t.tenantId]">Details</a>
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/tenants', t.tenantId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="remove(t)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="5" class="text-center text-muted py-4">No tenants found</td></tr> }
        </tbody>
      </table>
    </div>`
})
export class TenantListComponent implements OnInit {
  private service = inject(TenantService);
  private confirm = inject(ConfirmService);
  private notify = inject(NotificationService);
  items: Tenant[] = [];
  q = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.service.list({ q: this.q }).subscribe({ next: r => (this.items = r), error: () => undefined });
  }

  async remove(t: Tenant): Promise<void> {
    if (!(await this.confirm.ask(`Delete tenant ${t.fullName}? Tenants with lease history cannot be deleted.`, 'Delete'))) return;
    this.service.remove(t.tenantId!).subscribe({
      next: r => { this.notify.success(r.message); this.load(); },
      error: () => undefined
    });
  }
}
