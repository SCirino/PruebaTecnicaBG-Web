import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="rounded-xl border p-4 shadow-lg backdrop-blur-sm transition-all flex items-start justify-between gap-3"
          [ngClass]="{
            'bg-emerald-50/95 border-emerald-200 text-emerald-900': toast.type === 'success',
            'bg-rose-50/95 border-rose-200 text-rose-900': toast.type === 'error',
            'bg-amber-50/95 border-amber-200 text-amber-900': toast.type === 'warning',
            'bg-sky-50/95 border-sky-200 text-sky-900': toast.type === 'info'
          }">
          <div class="text-sm">
            <p class="font-semibold">{{ toast.title }}</p>
            <p class="mt-0.5 opacity-90">{{ toast.message }}</p>
          </div>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            class="text-xs font-bold opacity-60 hover:opacity-100 px-1">
            ✕
          </button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
