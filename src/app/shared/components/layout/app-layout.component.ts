import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NAV_ITEMS } from '../../../core/config/navigation.config';
import { AppHeaderComponent } from './app-header.component';
import { AppSidebarComponent } from './app-sidebar.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, AppHeaderComponent, AppSidebarComponent],
  template: `
    <div class="min-h-screen bg-slate-50">
      <app-sidebar
        [items]="navItems"
        [open]="sidebarOpen()"
        [collapsed]="collapsed()"
        (closed)="sidebarOpen.set(false)"
        (toggleCollapse)="toggleCollapsed()" />

      <div class="flex flex-col min-h-screen transition-all duration-200" [class.lg:pl-64]="!collapsed()" [class.lg:pl-16]="collapsed()">
        <app-header
          [title]="pageTitle()"
          [username]="username()"
          (menuToggle)="toggleSidebar()"
          (logout)="authService.logout()" />

        <main class="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class AppLayoutComponent {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly navItems = NAV_ITEMS;
  readonly sidebarOpen = signal(false);
  readonly collapsed = signal(false);
  readonly username = computed(() => this.authService.currentUser()?.username ?? '');

  readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.resolveTitle())
    ),
    { initialValue: '' }
  );

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  toggleCollapsed(): void {
    this.collapsed.update((value) => !value);
  }

  private resolveTitle(): string {
    let current = this.route;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current.snapshot.data['title'] ?? '';
  }
}
