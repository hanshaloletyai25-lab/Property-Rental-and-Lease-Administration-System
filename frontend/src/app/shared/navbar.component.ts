import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container-fluid">
        <a class="navbar-brand" routerLink="/dashboard">Rental &amp; Lease Admin</a>
        <button class="navbar-toggler" type="button" (click)="open = !open"><span class="navbar-toggler-icon"></span></button>
        <div class="collapse navbar-collapse" [class.show]="open">
          <ul class="navbar-nav me-auto">
            @for (l of links; track l.path) {
              <li class="nav-item">
                <a class="nav-link" [routerLink]="l.path" routerLinkActive="active" (click)="open = false">{{ l.label }}</a>
              </li>
            }
          </ul>
        </div>
      </div>
    </nav>`
})
export class NavbarComponent {
  open = false;
  links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/properties', label: 'Properties' },
    { path: '/units', label: 'Units' },
    { path: '/tenants', label: 'Tenants' },
    { path: '/leases', label: 'Leases' },
    { path: '/maintenance', label: 'Maintenance' }
  ];
}
