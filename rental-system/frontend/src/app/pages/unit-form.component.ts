import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PropertyService, UnitService } from '../core/resource.services';
import { Property } from '../core/models';
import { NotificationService } from '../core/notification.service';
import { FieldErrorComponent } from '../shared/field-error.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-unit-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent, StatusBadgeComponent],
  template: `
    <h3 class="page-title mb-3">{{ id ? 'Edit' : 'Add' }} rental unit</h3>
    <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-8">
          <label class="form-label">Property</label>
          <select class="form-select" formControlName="propertyId" [class.is-invalid]="bad('propertyId')">
            <option [ngValue]="null" disabled>Select a property</option>
            @for (p of properties; track p.propertyId) {
              <option [ngValue]="p.propertyId">{{ p.propertyCode }} - {{ p.propertyName }}{{ p.active ? '' : ' (inactive)' }}</option>
            }
          </select>
          <app-field-error [control]="f.propertyId" label="Property" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Unit number</label>
          <input class="form-control" formControlName="unitNumber" [class.is-invalid]="bad('unitNumber')">
          <app-field-error [control]="f.unitNumber" label="Unit number" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Floor</label>
          <input type="number" class="form-control" formControlName="floor" [class.is-invalid]="bad('floor')">
          <app-field-error [control]="f.floor" label="Floor" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Bedrooms</label>
          <input type="number" class="form-control" formControlName="bedrooms" [class.is-invalid]="bad('bedrooms')">
          <app-field-error [control]="f.bedrooms" label="Bedrooms" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Monthly rent</label>
          <input type="number" class="form-control" formControlName="monthlyRent" [class.is-invalid]="bad('monthlyRent')">
          <app-field-error [control]="f.monthlyRent" label="Monthly rent" />
        </div>
        @if (id) {
          <div class="col-12">Current status: <app-status-badge [value]="status" />
            <span class="text-muted small ms-2">(set automatically from leases)</span></div>
        }
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" [disabled]="saving">Save</button>
        <a class="btn btn-outline-secondary" routerLink="/units">Cancel</a>
      </div>
    </form>`
})
export class UnitFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(UnitService);
  private propertyService = inject(PropertyService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notify = inject(NotificationService);

  id: number | null = null;
  saving = false;
  status = '';
  properties: Property[] = [];
  form = this.fb.group({
    propertyId: this.fb.control<number | null>(null, Validators.required),
    unitNumber: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(20)]),
    floor: this.fb.control<number | null>(null, [Validators.required, Validators.min(-2), Validators.max(200)]),
    bedrooms: this.fb.control<number | null>(null, [Validators.required, Validators.min(0), Validators.max(20)]),
    monthlyRent: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)])
  });

  get f() { return this.form.controls; }
  bad(name: string): boolean { const c = this.form.get(name); return !!c && c.invalid && (c.touched || c.dirty); }

  ngOnInit(): void {
    this.propertyService.list().subscribe({ next: r => (this.properties = r), error: () => undefined });
    const param = this.route.snapshot.paramMap.get('id');
    if (param) {
      this.id = +param;
      this.service.get(this.id).subscribe({
        next: u => {
          this.status = u.unitStatus ?? '';
          this.form.patchValue({ propertyId: u.property.propertyId, unitNumber: u.unitNumber, floor: u.floor,
            bedrooms: u.bedrooms, monthlyRent: u.monthlyRent });
        },
        error: () => undefined
      });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.getRawValue();
    const body = { property: { propertyId: v.propertyId! }, unitNumber: v.unitNumber, floor: v.floor!,
      bedrooms: v.bedrooms!, monthlyRent: v.monthlyRent! };
    const req = this.id ? this.service.update(this.id, body) : this.service.create(body);
    req.subscribe({
      next: () => { this.notify.success('Unit saved'); this.router.navigate(['/units']); },
      error: () => (this.saving = false)
    });
  }
}
