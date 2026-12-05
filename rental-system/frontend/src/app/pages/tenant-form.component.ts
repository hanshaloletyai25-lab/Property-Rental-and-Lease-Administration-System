import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TenantService } from '../core/resource.services';
import { NotificationService } from '../core/notification.service';
import { FieldErrorComponent } from '../shared/field-error.component';

@Component({
  selector: 'app-tenant-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="page-title mb-3">{{ id ? 'Edit' : 'Register' }} tenant</h3>
    <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Tenant code</label>
          <input class="form-control" formControlName="tenantCode" [class.is-invalid]="bad('tenantCode')">
          <app-field-error [control]="f.tenantCode" label="Tenant code" />
        </div>
        <div class="col-md-8">
          <label class="form-label">Full name</label>
          <input class="form-control" formControlName="fullName" [class.is-invalid]="bad('fullName')">
          <app-field-error [control]="f.fullName" label="Full name" />
        </div>
        <div class="col-md-5">
          <label class="form-label">Phone</label>
          <input class="form-control" formControlName="phone" [class.is-invalid]="bad('phone')" placeholder="10-15 digits">
          <app-field-error [control]="f.phone" label="Phone" />
        </div>
        <div class="col-md-7">
          <label class="form-label">Email</label>
          <input class="form-control" formControlName="email" [class.is-invalid]="bad('email')">
          <app-field-error [control]="f.email" label="Email" />
        </div>
        <div class="col-12">
          <label class="form-label">Current address</label>
          <textarea class="form-control" rows="2" formControlName="currentAddress" [class.is-invalid]="bad('currentAddress')"></textarea>
          <app-field-error [control]="f.currentAddress" label="Current address" />
        </div>
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" [disabled]="saving">Save</button>
        <a class="btn btn-outline-secondary" routerLink="/tenants">Cancel</a>
      </div>
    </form>`
})
export class TenantFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(TenantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notify = inject(NotificationService);

  id: number | null = null;
  saving = false;
  form = this.fb.nonNullable.group({
    tenantCode: ['', [Validators.required, Validators.maxLength(20)]],
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\- ]{10,15}$/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    currentAddress: ['', [Validators.required, Validators.maxLength(250)]]
  });

  get f() { return this.form.controls; }
  bad(name: string): boolean { const c = this.form.get(name); return !!c && c.invalid && (c.touched || c.dirty); }

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('id');
    if (param) {
      this.id = +param;
      this.service.get(this.id).subscribe({ next: t => this.form.patchValue(t), error: () => undefined });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const body = this.form.getRawValue();
    const req = this.id ? this.service.update(this.id, body) : this.service.create(body);
    req.subscribe({
      next: () => { this.notify.success('Tenant saved'); this.router.navigate(['/tenants']); },
      error: () => (this.saving = false)
    });
  }
}
