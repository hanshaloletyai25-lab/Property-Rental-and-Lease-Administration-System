import { Component, inject } from '@angular/core';
import { ConfirmService } from '../core/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (confirm.state(); as s) {
      <div class="modal-backdrop fade show"></div>
      <div class="modal d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Please confirm</h5></div>
            <div class="modal-body">{{ s.message }}</div>
            <div class="modal-footer">
              <button class="btn btn-secondary" (click)="confirm.answer(false)">Cancel</button>
              <button class="btn btn-danger" (click)="confirm.answer(true)">{{ s.confirmLabel }}</button>
            </div>
          </div>
        </div>
      </div>
    }`
})
export class ConfirmDialogComponent {
  confirm = inject(ConfirmService);
}
