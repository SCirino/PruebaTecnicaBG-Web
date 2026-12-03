import { Component, computed, input, output, signal } from '@angular/core';
import { AppIconComponent } from '../icon/app-icon.component';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterField {
  key: string;
  label: string;
  type?: 'text' | 'select' | 'date';
  placeholder?: string;
  options?: FilterOption[];
}

export type FilterValues = Record<string, string>;

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [AppIconComponent],
  template: `
    <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <button
        type="button"
        (click)="toggle()"
        [attr.aria-expanded]="open()"
        class="w-full flex items-center justify-between px-5 py-3.5 bg-slate-50 hover:bg-slate-100 transition text-left">
        <span class="flex items-center gap-2 font-semibold text-slate-900">
          {{ title() }}
          @if (activeCount() > 0) {
            <span class="px-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs">{{ activeCount() }}</span>
          }
        </span>
        <app-icon [name]="open() ? 'chevron-up' : 'chevron-down'" class="text-slate-500" />
      </button>

      @if (open()) {
        <div class="p-5 space-y-5" (keyup.enter)="buscar()">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            @for (field of fields(); track field.key) {
              <div>
                <label [attr.for]="'filtro-' + field.key" class="block text-sm font-medium text-slate-700 mb-1">{{ field.label }}</label>
                @if (field.type === 'select') {
                  <select
                    [id]="'filtro-' + field.key"
                    [value]="valorDe(field.key)"
                    (change)="setValue(field.key, $any($event.target).value)"
                    class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Todos</option>
                    @for (opt of field.options ?? []; track opt.value) {
                      <option [value]="opt.value">{{ opt.label }}</option>
                    }
                  </select>
                } @else {
                  <input
                    [id]="'filtro-' + field.key"
                    [type]="field.type === 'date' ? 'date' : 'text'"
                    [placeholder]="field.placeholder ?? ''"
                    [value]="valorDe(field.key)"
                    (input)="setValue(field.key, $any($event.target).value)"
                    class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                }
              </div>
            }
          </div>

          <div class="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              (click)="limpiar()"
              class="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
              Limpiar
            </button>
            <button
              type="button"
              (click)="buscar()"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition">
              <app-icon name="search" class="w-4 h-4" />
              Buscar
            </button>
          </div>
        </div>
      }
    </section>
  `
})
export class AppFilterPanelComponent {
  readonly title = input('Filtros de Búsqueda');
  readonly fields = input.required<FilterField[]>();
  readonly search = output<FilterValues>();
  readonly clear = output<void>();

  readonly open = signal(false);
  readonly draft = signal<FilterValues>({});
  readonly applied = signal<FilterValues>({});
  readonly activeCount = computed(() => Object.keys(this.applied()).length);

  toggle(): void {
    this.open.update((value) => !value);
  }

  valorDe(key: string): string {
    return this.draft()[key] ?? '';
  }

  setValue(key: string, value: string): void {
    this.draft.update((current) => ({ ...current, [key]: value }));
  }

  buscar(): void {
    const values: FilterValues = {};
    for (const [key, value] of Object.entries(this.draft())) {
      const trimmed = value.trim();
      if (trimmed) values[key] = trimmed;
    }
    this.applied.set(values);
    this.search.emit(values);
  }

  limpiar(): void {
    this.draft.set({});
    this.applied.set({});
    this.clear.emit();
  }
}
