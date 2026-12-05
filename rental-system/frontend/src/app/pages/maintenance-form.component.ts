import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MaintenanceService, TenantService, UnitService } from '../core/resource.services';
import { MAINTENANCE_FLOW, RentalUnit, Tenant } from '../core/models';
import { NotificationService } from '../core/notification.service';
import { FieldErrorComponent } from '../shared/field-error.component';

@Component({
  selector: 'app-maintenance-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="page-title mb-3">{{ id ? 'Update' : 'Log' }} maintenance request</h3>
    <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label">Unit</label>
          <select class="form-select" formControlName="unitId" [class.is-invalid]="bad('unitId')">
            <option [ngValue]="null" disabled>Select a unit</option>
            @for (u of units; track u.unitId) { <option [ngValue]="u.unitId">{{ u.property.propertyName }} - {{ u.unitNumber }}</option> }
          </select>
          <app-field-error [control]="f.unitId" label="Unit" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Reporting tenant</label>
          <select class="form-select" formControlName="tenantId" [class.is-invalid]="bad('tenantId')">
            <option [ngValue]="null" disabled>Select a tenant</option>
            @for (t of tenants; track t.tenantId) { <option [ngValue]="t.tenantId">{{ t.fullName }}</option> }
          </select>
          <app-field-error [control]="f.tenantId" label="Tenant" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Request date</label>
          <input type="date" class="form-control" formControlName="requestDate" [class.is-invalid]="bad('requestDate')">
          <app-field-error [control]="f.requestDate" label="Request date" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Issue category</label>
          <select class="form-select" formControlName="issueCategory">
            <option>Plumbing</option><option>Electrical</option><option>HVAC</option>
            <option>Carpentry</option><option>Appliance</option><option>Other</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label">Priority</label>
          <select class="form-select" formControlName="priority">
            <option>Low</option><option>Medium</option><option>High</option><option>Urgent</option>
          </select>
        </div>
        <div class="col-12">
          <label class="form-label">Description</label>
          <textarea class="form-control" rows="3" formControlName="description" [class.is-invalid]="bad('description')"></textarea>
          <app-field-error [control]="f.description" label="Description" />
        </div>
        @if (id) {
          <div class="col-md-4">
            <label class="form-label">Status</label>
            <select class="form-select" formControlName="status">
              @for (s of allowedStatuses; track s) { <option>{{ s }}</option> }
            </select>
          </div>
          <div class="col-md-8">
            <label class="form-label">Resolution notes {{ f.status.value === 'Resolved' ? '(required)' : '' }}</label>
            <textarea class="form-control" rows="2" formControlName="resolutionNotes" [class.is-invalid]="bad('resolutionNotes')"></textarea>
            <app-field-error [control]="f.resolutionNotes" label="Resolution notes" />
          </div>
        }
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" [disabled]="saving">Save</button>
        <a class="btn btn-outline-secondary" routerLink="/maintenance">Cancel</a>
      </div>
    </form>`
})
export class MaintenanceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(MaintenanceService);
  private unitService = inject(UnitService);
  private tenantService = inject(TenantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notify = inject(NotificationService);

  id: number | null = null;
  saving = false;
  units: RentalUnit[] = [];
  tenants: Tenant[] = [];
  allowedStatuses: string[] = ['Open'];
  form = this.fb.group({
    unitId: this.fb.control<number | null>(null, Validators.required),
    tenantId: this.fb.control<number | null>(null, Validators.required),
    requestDate: this.fb.nonNullable.control(new Date().toISOString().substring(0, 10), Validators.required),
    issueCategory: this.fb.nonNullable.control('Plumbing', Validators.required),
    priority: this.fb.nonNullable.control('Medium', Validators.required),
    description: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(500)]),
    status: this.fb.nonNullable.control('Open'),
    resolutionNotes: this.fb.nonNullable.control('', Validators.maxLength(500))
  });

  get f() { return this.form.controls; }
  bad(name: string): boolean { const c = this.form.get(name); return !!c && c.invalid && (c.touched || c.dirty); }

  ngOnInit(): void {
    this.unitService.list().subscribe({ next: r => (this.units = r), error: () => undefined });
    this.tenantService.list().subscribe({ next: r => (this.tenants = r), error: () => undefined });
    this.f.status.valueChanges.subscribe(s => {
      const notes = this.f.resolutionNotes;
      notes.setValidators(s === 'Resolved' ? [Validators.required, Validators.maxLength(500)] : [Validators.maxLength(500)]);
      notes.updateValueAndValidity();
    });
    const param = this.route.snapshot.paramMap.get('id');
    if (param) {
      this.id = +param;
      this.service.get(this.id).subscribe({
        next: r => {
          const i = MAINTENANCE_FLOW.indexOf(r.status ?? 'Open');
          this.allowedStatuses = MAINTENANCE_FLOW.slice(i, i + 2);   // current status or the next one only
          this.form.patchValue({
            unitId: r.unit.unitId, tenantId: r.tenant.tenantId, requestDate: r.requestDate, issueCategory: r.issueCategory,
            priority: r.priority, description: r.description, status: r.status, resolutionNotes: r.resolutionNotes ?? ''
          });
        },
        error: () => undefined
      });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.getRawValue();
    const body = {
      unit: { unitId: v.unitId! }, tenant: { tenantId: v.tenantId! }, requestDate: v.requestDate,
      issueCategory: v.issueCategory, priority: v.priority, description: v.description,
      status: this.id ? v.status : 'Open', resolutionNotes: v.resolutionNotes || null
    };
    const req = this.id ? this.service.update(this.id, body) : this.service.create(body);
    req.subscribe({
      next: () => { this.notify.success('Maintenance request saved'); this.router.navigate(['/maintenance']); },
      error: () => (this.saving = false)
    });
  }
}
