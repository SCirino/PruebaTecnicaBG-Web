import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavItem } from '../../../core/models/models';
import { AppIconComponent } from '../icon/app-icon.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AppIconComponent],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" (click)="closed.emit()"></div>
    }

    <aside
      class="fixed inset-y-0 left-0 z-40 flex flex-col bg-slate-900 text-slate-300 transition-all duration-200 lg:translate-x-0"
      [class.w-64]="!collapsed()"
      [class.w-16]="collapsed()"
      [class.-translate-x-full]="!open()">
      <div class="h-16 flex items-center gap-3 px-4 border-b border-slate-800" [class.justify-center]="collapsed()">
        <div class="w-9 h-9 shrink-0 rounded-lg bg-indigo-500 text-white font-bold flex items-center justify-center text-sm">IN</div>
        @if (!collapsed()) {
          <span class="font-semibold text-white truncate">Inventario</span>
        }
      </div>

      <nav class="flex-1 p-3 space-y-1">
        @for (item of items(); track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="bg-slate-800 text-white"
            (click)="closed.emit()"
            [title]="item.label"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition"
            [class.justify-center]="collapsed()">
            <app-icon [name]="item.icon" class="shrink-0" />
            @if (!collapsed()) {
              <span class="truncate">{{ item.label }}</span>
            }
          </a>
        }
      </nav>

      <div class="hidden lg:block p-3 border-t border-slate-800">
        <button
          type="button"
          (click)="toggleCollapse.emit()"
          [attr.aria-label]="collapsed() ? 'Expandir menú' : 'Contraer menú'"
          class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition"
          [class.justify-center]="collapsed()">
          <app-icon [name]="collapsed() ? 'chevron-right' : 'chevron-left'" class="shrink-0" />
          @if (!collapsed()) {
            <span>Contraer</span>
          }
        </button>
      </div>
    </aside>
  `
})
export class AppSidebarComponent {
  readonly items = input.required<NavItem[]>();
  readonly open = input(false);
  readonly collapsed = input(false);
  readonly closed = output<void>();
  readonly toggleCollapse = output<void>();
}
