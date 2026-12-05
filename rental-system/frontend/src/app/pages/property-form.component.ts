import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PropertyService } from '../core/resource.services';
import { NotificationService } from '../core/notification.service';
import { FieldErrorComponent } from '../shared/field-error.component';

@Component({
  selector: 'app-property-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="page-title mb-3">{{ id ? 'Edit' : 'Add' }} property</h3>
    <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Property code</label>
          <input class="form-control" formControlName="propertyCode" [class.is-invalid]="bad('propertyCode')">
          <app-field-error [control]="f.propertyCode" label="Property code" />
        </div>
        <div class="col-md-8">
          <label class="form-label">Property name</label>
          <input class="form-control" formControlName="propertyName" [class.is-invalid]="bad('propertyName')">
          <app-field-error [control]="f.propertyName" label="Property name" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Type</label>
          <select class="form-select" formControlName="propertyType">
            <option>Residential</option><option>Commercial</option><option>Mixed Use</option>
          </select>
        </div>
        <div class="col-md-8">
          <label class="form-label">Address</label>
          <input class="form-control" formControlName="address" [class.is-invalid]="bad('address')">
          <app-field-error [control]="f.address" label="Address" />
        </div>
        <div class="col-md-6">
          <label class="form-label">City</label>
          <input class="form-control" formControlName="city" [class.is-invalid]="bad('city')">
          <app-field-error [control]="f.city" label="City" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Manager name</label>
          <input class="form-control" formControlName="managerName" [class.is-invalid]="bad('managerName')">
          <app-field-error [control]="f.managerName" label="Manager name" />
        </div>
        <div class="col-12 form-check ms-2">
          <input type="checkbox" class="form-check-input" id="active" formControlName="active">
          <label class="form-check-label" for="active">Active</label>
        </div>
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" [disabled]="saving">Save</button>
        <a class="btn btn-outline-secondary" routerLink="/properties">Cancel</a>
      </div>
    </form>`
})
export class PropertyFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(PropertyService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notify = inject(NotificationService);

  id: number | null = null;
  saving = false;
  form = this.fb.nonNullable.group({
    propertyCode: ['', [Validators.required, Validators.maxLength(20)]],
    propertyName: ['', [Validators.required, Validators.maxLength(100)]],
    propertyType: ['Residential', Validators.required],
    address: ['', [Validators.required, Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.maxLength(60)]],
    managerName: ['', [Validators.required, Validators.maxLength(100)]],
    active: [true]
  });

  get f() { return this.form.controls; }
  bad(name: string): boolean { const c = this.form.get(name); return !!c && c.invalid && (c.touched || c.dirty); }

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('id');
    if (param) {
      this.id = +param;
      this.service.get(this.id).subscribe({ next: p => this.form.patchValue(p), error: () => undefined });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const body = this.form.getRawValue();
    const req = this.id ? this.service.update(this.id, body) : this.service.create(body);
    req.subscribe({
      next: () => { this.notify.success('Property saved'); this.router.navigate(['/properties']); },
      error: () => (this.saving = false)
    });
  }
}
