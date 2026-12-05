import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LeaseService, TenantService, UnitService } from '../core/resource.services';
import { RentalUnit, Tenant } from '../core/models';
import { NotificationService } from '../core/notification.service';
import { FieldErrorComponent } from '../shared/field-error.component';

function dateOrder(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value as string | null;
  const end = group.get('endDate')?.value as string | null;
  return start && end && end <= start ? { dateOrder: true } : null;
}

@Component({
  selector: 'app-lease-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="page-title mb-3">{{ id ? 'Edit' : 'Create' }} lease</h3>
    <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Lease number</label>
          <input class="form-control" formControlName="leaseNumber" [class.is-invalid]="bad('leaseNumber')">
          <app-field-error [control]="f.leaseNumber" label="Lease number" />
        </div>
        <div class="col-md-8">
          <label class="form-label">Unit</label>
          <select class="form-select" formControlName="unitId" [class.is-invalid]="bad('unitId')" (change)="onUnitChange()">
            <option [ngValue]="null" disabled>Select a unit</option>
            @for (u of units; track u.unitId) {
              <option [ngValue]="u.unitId">{{ u.property.propertyName }} - {{ u.unitNumber }} ({{ u.unitStatus }})</option>
            }
          </select>
          <app-field-error [control]="f.unitId" label="Unit" />
        </div>
        <div class="col-md-12">
          <label class="form-label">Tenant</label>
          <select class="form-select" formControlName="tenantId" [class.is-invalid]="bad('tenantId')">
            <option [ngValue]="null" disabled>Select a tenant</option>
            @for (t of tenants; track t.tenantId) { <option [ngValue]="t.tenantId">{{ t.tenantCode }} - {{ t.fullName }}</option> }
          </select>
          <app-field-error [control]="f.tenantId" label="Tenant" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Start date</label>
          <input type="date" class="form-control" formControlName="startDate" [class.is-invalid]="bad('startDate')">
          <app-field-error [control]="f.startDate" label="Start date" />
        </div>
        <div class="col-md-6">
          <label class="form-label">End date</label>
          <input type="date" class="form-control" formControlName="endDate" [class.is-invalid]="bad('endDate') || form.hasError('dateOrder')">
          <app-field-error [control]="f.endDate" label="End date" />
          @if (form.hasError('dateOrder') && f.endDate.touched) {
            <div class="invalid-feedback d-block">End date must be after the start date</div>
          }
        </div>
        <div class="col-md-6">
          <label class="form-label">Monthly rent</label>
          <input type="number" class="form-control" formControlName="monthlyRent" [class.is-invalid]="bad('monthlyRent')">
          <app-field-error [control]="f.monthlyRent" label="Monthly rent" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Deposit amount</label>
          <input type="number" class="form-control" formControlName="depositAmount" [class.is-invalid]="bad('depositAmount')">
          <app-field-error [control]="f.depositAmount" label="Deposit amount" />
        </div>
        @if (id) {
          <div class="col-md-6">
            <label class="form-label">Lease status</label>
            <select class="form-select" formControlName="leaseStatus">
              <option>Active</option><option>Expired</option><option>Terminated</option>
            </select>
          </div>
        }
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" [disabled]="saving">Save</button>
        <a class="btn btn-outline-secondary" routerLink="/leases">Cancel</a>
      </div>
    </form>`
})
export class LeaseFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(LeaseService);
  private unitService = inject(UnitService);
  private tenantService = inject(TenantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notify = inject(NotificationService);

  id: number | null = null;
  saving = false;
  units: RentalUnit[] = [];
  tenants: Tenant[] = [];
  form = this.fb.group({
    leaseNumber: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(30)]),
    unitId: this.fb.control<number | null>(null, Validators.required),
    tenantId: this.fb.control<number | null>(null, Validators.required),
    startDate: this.fb.nonNullable.control('', Validators.required),
    endDate: this.fb.nonNullable.control('', Validators.required),
    monthlyRent: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    depositAmount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    leaseStatus: this.fb.nonNullable.control('Active')
  }, { validators: [dateOrder] });

  get f() { return this.form.controls; }
  bad(name: string): boolean { const c = this.form.get(name); return !!c && c.invalid && (c.touched || c.dirty); }

  ngOnInit(): void {
    this.unitService.list().subscribe({ next: r => (this.units = r), error: () => undefined });
    this.tenantService.list().subscribe({ next: r => (this.tenants = r), error: () => undefined });
    const param = this.route.snapshot.paramMap.get('id');
    if (param) {
      this.id = +param;
      this.service.get(this.id).subscribe({
        next: l => this.form.patchValue({
          leaseNumber: l.leaseNumber, unitId: l.unit.unitId, tenantId: l.tenant.tenantId, startDate: l.startDate,
          endDate: l.endDate, monthlyRent: l.monthlyRent, depositAmount: l.depositAmount, leaseStatus: l.leaseStatus
        }),
        error: () => undefined
      });
    }
  }

  /** Pre-fill rent and a deposit (3 x rent, editable) from the chosen unit when creating a lease. */
  onUnitChange(): void {
    if (this.id) return;
    const unit = this.units.find(u => u.unitId === this.form.value.unitId);
    if (unit) this.form.patchValue({ monthlyRent: unit.monthlyRent, depositAmount: unit.monthlyRent * 3 });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.getRawValue();
    const body = {
      leaseNumber: v.leaseNumber, unit: { unitId: v.unitId! }, tenant: { tenantId: v.tenantId! },
      startDate: v.startDate, endDate: v.endDate, monthlyRent: v.monthlyRent!, depositAmount: v.depositAmount!,
      leaseStatus: this.id ? v.leaseStatus : 'Active'
    };
    const req = this.id ? this.service.update(this.id, body) : this.service.create(body);
    req.subscribe({
      next: () => { this.notify.success('Lease saved'); this.router.navigate(['/leases']); },
      error: () => (this.saving = false)
    });
  }
}
