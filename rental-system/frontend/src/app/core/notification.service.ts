import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; type: 'success' | 'danger'; text: string; }

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  success(text: string): void { this.push('success', text); }
  error(text: string): void { this.push('danger', text); }

  dismiss(id: number): void { this.toasts.update(list => list.filter(t => t.id !== id)); }

  private push(type: Toast['type'], text: string): void {
    const id = this.nextId++;
    this.toasts.update(list => [...list, { id, type, text }]);
    setTimeout(() => this.dismiss(id), 5000);
  }
}
