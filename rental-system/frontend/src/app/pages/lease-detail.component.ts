import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LeaseService } from '../core/resource.services';
import { Lease } from '../core/models';
import { ConfirmService } from '../core/confirm.service';
import { NotificationService } from '../core/notification.service';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-lease-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, CurrencyPipe, StatusBadgeComponent],
  template: `
    @if (lease) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3 class="page-title m-0">Lease {{ lease.leaseNumber }} <app-status-badge [value]="lease.leaseStatus" /></h3>
        <div>
          <a class="btn btn-outline-primary me-2" [routerLink]="['/leases', lease.leaseId, 'edit']">Edit</a>
          <a class="btn btn-outline-secondary" routerLink="/leases">Back</a>
        </div>
      </div>
      <div class="form-card mb-4">
        <dl class="row mb-0">
          <dt class="col-sm-3">Tenant</dt>
          <dd class="col-sm-9"><a [routerLink]="['/tenants', lease.tenant.tenantId]">{{ lease.tenant.fullName }}</a> ({{ lease.tenant.phone }})</dd>
          <dt class="col-sm-3">Property</dt><dd class="col-sm-9">{{ lease.unit.property?.propertyName }}, {{ lease.unit.property?.city }}</dd>
          <dt class="col-sm-3">Unit</dt><dd class="col-sm-9">{{ lease.unit.unitNumber }} (floor {{ lease.unit.floor }}, {{ lease.unit.bedrooms }} bedrooms)</dd>
          <dt class="col-sm-3">Period</dt><dd class="col-sm-9">{{ lease.startDate | date: 'dd MMM yyyy' }} to {{ lease.endDate | date: 'dd MMM yyyy' }}</dd>
          <dt class="col-sm-3">Monthly rent</dt><dd class="col-sm-9">{{ lease.monthlyRent | currency: 'INR' }}</dd>
          <dt class="col-sm-3">Deposit</dt><dd class="col-sm-9">{{ lease.depositAmount | currency: 'INR' }}</dd>
        </dl>
      </div>

      @if (lease.leaseStatus !== 'Terminated') {
        <div class="form-card mb-4">
          <h5>Renew lease</h5>
          <div class="row g-2 align-items-end">
            <div class="col-md-4"><label class="form-label">New end date</label>
              <input type="date" class="form-control" [(ngModel)]="newEnd" [min]="lease.endDate"></div>
            <div class="col-md-4"><label class="form-label">New monthly rent (optional)</label>
              <input type="number" class="form-control" [(ngModel)]="newRent"></div>
            <div class="col-md-4">
              <button class="btn btn-success me-2" [disabled]="!newEnd" (click)="renew()">Renew</button>
              <button class="btn btn-outline-danger" (click)="terminate()">Terminate</button>
            </div>
          </div>
        </div>
      }
    }`
})
export class LeaseDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(LeaseService);
  private confirm = inject(ConfirmService);
  private notify = inject(NotificationService);
  lease: Lease | null = null;
  newEnd = '';
  newRent: number | null = null;

  ngOnInit(): void { this.load(); }

  private load(): void {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.service.get(id).subscribe({ next: l => (this.lease = l), error: () => undefined });
  }

  renew(): void {
    this.service.renew(this.lease!.leaseId!, this.newEnd, this.newRent).subscribe({
      next: l => { this.lease = l; this.newEnd = ''; this.newRent = null; this.notify.success('Lease renewed'); },
      error: () => undefined
    });
  }

  async terminate(): Promise<void> {
    if (!(await this.confirm.ask('Terminate this lease? The unit will become vacant.', 'Terminate'))) return;
    this.service.terminate(this.lease!.leaseId!).subscribe({
      next: l => { this.lease = l; this.notify.success('Lease terminated'); },
      error: () => undefined
    });
  }
}
