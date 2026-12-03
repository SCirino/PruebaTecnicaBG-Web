import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProveedorService } from '../../core/services/proveedor.service';
import { ToastService } from '../../core/services/toast.service';
import { Proveedor } from '../../core/models/models';

@Component({
  selector: 'app-proveedor-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900">{{ proveedor() ? 'Editar proveedor' : 'Nuevo proveedor' }}</h2>
          <button type="button" (click)="closed.emit()" aria-label="Cerrar" class="text-slate-400 hover:text-slate-600 text-xl leading-none">✕</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nombre *</label>
            <input
              type="text"
              formControlName="nombre"
              placeholder="Ej. Proveedor A - TechGlobal"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            @if (form.controls.nombre.invalid && form.controls.nombre.touched) {
              <p class="text-xs text-rose-600 mt-1">El nombre es requerido (máximo 150 caracteres).</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">RUC *</label>
            <input
              type="text"
              formControlName="ruc"
              placeholder="Ej. 1790012345001"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            @if (form.controls.ruc.invalid && form.controls.ruc.touched) {
              <p class="text-xs text-rose-600 mt-1">El RUC es requerido (máximo 20 caracteres).</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Contacto</label>
            <input
              type="text"
              formControlName="contacto"
              placeholder="Ej. ventas@proveedor.com"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              (click)="closed.emit()"
              class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium">
              Cancelar
            </button>
            <button
              type="submit"
              [disabled]="saving()"
              class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm">
              {{ saving() ? 'Guardando...' : (proveedor() ? 'Actualizar' : 'Guardar') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class ProveedorFormModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly proveedorService = inject(ProveedorService);
  private readonly toast = inject(ToastService);

  readonly proveedor = input<Proveedor | null>(null);
  readonly closed = output<void>();
  readonly saved = output<void>();

  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    ruc: ['', [Validators.required, Validators.maxLength(20)]],
    contacto: ['', [Validators.maxLength(150)]]
  });

  ngOnInit(): void {
    const actual = this.proveedor();
    if (actual) {
      this.form.patchValue({ nombre: actual.nombre, ruc: actual.ruc, contacto: actual.contacto });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valor = this.form.getRawValue();
    const actual = this.proveedor();
    const request$ = actual
      ? this.proveedorService.update(actual.id, { ...valor, activo: actual.activo })
      : this.proveedorService.create(valor);

    this.saving.set(true);
    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(actual ? 'Proveedor actualizado correctamente.' : 'Proveedor registrado correctamente.');
        this.saved.emit();
      },
      error: () => this.saving.set(false)
    });
  }
}
