import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Field-level validation message for a reactive-form control. */
@Component({
  selector: 'app-field-error',
  standalone: true,
  template: `@if (control && control.invalid && (control.touched || control.dirty)) {
    <div class="invalid-feedback d-block">{{ message() }}</div>
  }`
})
export class FieldErrorComponent {
  @Input() control: AbstractControl | null = null;
  @Input() label = 'This field';

  message(): string {
    const e = this.control?.errors;
    if (!e) return '';
    if (e['required']) return `${this.label} is required`;
    if (e['minlength']) return `${this.label} must be at least ${e['minlength'].requiredLength} characters`;
    if (e['maxlength']) return `${this.label} must be at most ${e['maxlength'].requiredLength} characters`;
    if (e['email']) return `${this.label} must be a valid email address`;
    if (e['pattern']) return `${this.label} has an invalid format`;
    if (e['min']) return `${this.label} must be at least ${e['min'].min}`;
    if (e['max']) return `${this.label} must be at most ${e['max'].max}`;
    return `${this.label} is invalid`;
  }
}
