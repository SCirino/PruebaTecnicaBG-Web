import { Component, input, output } from '@angular/core';
import { AppIconComponent } from '../icon/app-icon.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [AppIconComponent],
  template: `
    <header class="h-16 bg-white border-b border-slate-200 sticky top-0 z-20 flex items-center justify-between gap-4 px-4 sm:px-6">
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          (click)="menuToggle.emit()"
          aria-label="Abrir menú"
          class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
          <app-icon name="menu" />
        </button>
        <h1 class="text-lg font-bold text-slate-900 truncate">{{ title() }}</h1>
      </div>

      <div class="flex items-center gap-3">
        <span class="text-sm text-slate-600 hidden sm:inline">
          Hola, <strong class="text-slate-900">{{ username() }}</strong>
        </span>
        <button
          type="button"
          (click)="logout.emit()"
          class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-sm font-medium text-slate-700 transition">
          <app-icon name="logout" class="w-4 h-4" />
          <span class="hidden sm:inline">Cerrar sesión</span>
        </button>
      </div>
    </header>
  `
})
export class AppHeaderComponent {
  readonly title = input('');
  readonly username = input('');
  readonly menuToggle = output<void>();
  readonly logout = output<void>();
}
