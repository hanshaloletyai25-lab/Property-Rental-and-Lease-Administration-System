import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar.component';
import { ConfirmDialogComponent } from './shared/confirm-dialog.component';
import { LoadingService } from './core/loading.service';
import { NotificationService } from './core/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, ConfirmDialogComponent],
  template: `
    @if (loading.pending() > 0) {
      <div class="progress spinner-bar"><div class="progress-bar progress-bar-striped progress-bar-animated w-100"></div></div>
    }
    <app-navbar />
    <div class="toast-area">
      @for (t of notify.toasts(); track t.id) {
        <div class="alert alert-dismissible shadow-sm" [class]="'alert-' + t.type">
          {{ t.text }}
          <button type="button" class="btn-close" (click)="notify.dismiss(t.id)"></button>
        </div>
      }
    </div>
    <main class="container py-4"><router-outlet /></main>
    <app-confirm-dialog />`
})
export class AppComponent {
  loading = inject(LoadingService);
  notify = inject(NotificationService);
}
