import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" aria-busy="true" aria-live="polite">
      <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 grid gap-4" [style.grid-template-columns]="gridTemplate()">
        @for (c of columnIndexes(); track c) {
          <div class="h-3 w-2/3 rounded bg-slate-200 animate-pulse"></div>
        }
      </div>
      @for (r of rowIndexes(); track r) {
        <div class="px-4 py-4 grid gap-4 items-center border-b border-slate-100 last:border-b-0" [style.grid-template-columns]="gridTemplate()">
          @for (w of widths(); track $index) {
            <div class="h-4 rounded bg-slate-200 animate-pulse" [style.width]="w"></div>
          }
        </div>
      }
    </div>
  `
})
export class AppSkeletonComponent {
  readonly rows = input(5);
  readonly columns = input(4);

  private readonly widthCycle = ['75%', '50%', '66%', '40%'];

  rowIndexes(): number[] {
    return Array.from({ length: this.rows() }, (_, i) => i);
  }

  columnIndexes(): number[] {
    return Array.from({ length: this.columns() }, (_, i) => i);
  }

  widths(): string[] {
    return this.columnIndexes().map((i) => this.widthCycle[i % this.widthCycle.length]);
  }

  gridTemplate(): string {
    return `repeat(${this.columns()}, minmax(0, 1fr))`;
  }
}
