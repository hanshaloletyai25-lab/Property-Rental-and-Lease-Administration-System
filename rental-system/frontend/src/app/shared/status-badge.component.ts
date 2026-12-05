import { Component, Input } from '@angular/core';

/** Coloured badge used for unit, lease, request status and priority values. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="'bg-' + colour()">{{ value }}</span>`
})
export class StatusBadgeComponent {
  @Input() value: string | null | undefined = '';

  colour(): string {
    switch (this.value) {
      case 'Occupied': case 'Active': case 'Resolved': case 'Low': return 'success';
      case 'Vacant': case 'Open': case 'Urgent': return 'danger';
      case 'Expired': case 'Medium': case 'Assigned': return 'warning text-dark';
      case 'In Progress': case 'High': return 'info text-dark';
      case 'Terminated': case 'Inactive': return 'secondary';
      default: return 'secondary';
    }
  }
}
