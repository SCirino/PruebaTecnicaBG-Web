import { Directive, Component, TemplateRef, computed, contentChildren, inject, input } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';

export interface DataTableColumn {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  grouped?: boolean;
}

@Directive({
  selector: 'ng-template[dtCell]',
  standalone: true
})
export class DataTableCellDirective {
  readonly dtCell = input.required<string>();
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet],
  template: `
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-200">
            <tr>
              @for (col of columns(); track col.key) {
                <th
                  scope="col"
                  class="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600 whitespace-nowrap"
                  [ngClass]="alignClass(col.align)">
                  {{ col.header }}
                </th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            @for (row of rows(); track rowKey()(row); let i = $index) {
              <tr class="hover:bg-slate-50 transition">
                @for (col of columns(); track col.key) {
                  @if (!col.grouped || spans()[i] > 0) {
                    <td
                      class="py-3 px-4 align-middle"
                      [ngClass]="[alignClass(col.align), cellClassOf(row, col)]"
                      [attr.rowspan]="col.grouped && spans()[i] > 1 ? spans()[i] : null">
                      @if (templateFor(col.key); as tpl) {
                        <ng-container *ngTemplateOutlet="tpl; context: { $implicit: row, column: col }" />
                      } @else {
                        {{ valueOf(row, col.key) }}
                      }
                    </td>
                  }
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="columns().length" class="p-8 text-center text-sm text-slate-500">
                  {{ emptyMessage() }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class DataTableComponent<T> {
  readonly columns = input.required<DataTableColumn[]>();
  readonly rows = input.required<T[]>();
  readonly rowKey = input<(row: T) => unknown>((row: T) => (row as { id?: unknown }).id ?? row);
  readonly emptyMessage = input('No hay registros para mostrar.');
  readonly groupKey = input<((row: T) => unknown) | null>(null);
  readonly cellClass = input<((row: T, col: DataTableColumn) => string) | null>(null);

  private readonly cellTemplates = contentChildren(DataTableCellDirective);

  readonly spans = computed(() => {
    const rows = this.rows();
    const key = this.groupKey();
    const result: number[] = rows.map(() => 1);
    if (!key) return result;

    let start = 0;
    for (let i = 1; i <= rows.length; i++) {
      if (i === rows.length || key(rows[i]) !== key(rows[start])) {
        result[start] = i - start;
        for (let j = start + 1; j < i; j++) result[j] = 0;
        start = i;
      }
    }
    return result;
  });

  templateFor(key: string): TemplateRef<unknown> | undefined {
    return this.cellTemplates().find((cell) => cell.dtCell() === key)?.template;
  }

  cellClassOf(row: T, col: DataTableColumn): string {
    return this.cellClass()?.(row, col) ?? '';
  }

  valueOf(row: T, key: string): unknown {
    return (row as Record<string, unknown>)[key] ?? '—';
  }

  alignClass(align: DataTableColumn['align'] = 'left'): string {
    return {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right'
    }[align];
  }
}
