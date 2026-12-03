import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Producto, ProductoLoteRequest, Proveedor } from '../../core/models/models';
import { ProductoService } from '../../core/services/producto.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-producto-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900">
            {{ producto ? 'Editar Producto' : 'Nuevo Producto' }}
          </h2>
          <button type="button" (click)="closed.emit()" class="text-slate-400 hover:text-slate-600 text-xl leading-none">
            ✕
          </button>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-6 overflow-y-auto space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Código *</label>
              <input
                type="text"
                formControlName="codigo"
                placeholder="Ej. MON-4K-50"
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              @if (form.controls.codigo.invalid && form.controls.codigo.touched) {
                <p class="text-xs text-rose-600 mt-1">El código es requerido.</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Nombre *</label>
              <input
                type="text"
                formControlName="nombre"
                placeholder="Ej. Monitor 50 pulgadas 4K"
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              @if (form.controls.nombre.invalid && form.controls.nombre.touched) {
                <p class="text-xs text-rose-600 mt-1">El nombre es requerido.</p>
              }
            </div>

            <div class="sm:col-span-2">
              <label class="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
              <textarea
                formControlName="descripcion"
                rows="2"
                placeholder="Descripción breve del producto..."
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
            </div>
          </div>

          <!-- Lotes / Proveedores -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <div>
                <h3 class="text-sm font-semibold text-slate-900">Precios y Stock por Proveedor / Lote *</h3>
                <p class="text-xs text-slate-500">Agregue una o más combinaciones de proveedor, lote, precio y stock.</p>
              </div>
              <button
                type="button"
                (click)="addLote()"
                class="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition">
                + Agregar Lote
              </button>
            </div>

            <div formArrayName="lotes" class="space-y-3">
              @for (lote of lotesArray.controls; track $index) {
                <div [formGroupName]="$index" class="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 items-start">
                  <div class="sm:col-span-4">
                    <label class="block text-xs font-medium text-slate-600 mb-1">Proveedor *</label>
                    <select
                      formControlName="proveedorId"
                      class="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                      <option [ngValue]="0" disabled>Seleccione...</option>
                      @for (prov of proveedores; track prov.id) {
                        <option [ngValue]="prov.id">{{ prov.nombre }}</option>
                      }
                    </select>
                  </div>

                  <div class="sm:col-span-3">
                    <label class="block text-xs font-medium text-slate-600 mb-1">N° Lote *</label>
                    <input
                      type="text"
                      formControlName="numeroLote"
                      placeholder="LOT-001"
                      class="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>

                  <div class="sm:col-span-2">
                    <label class="block text-xs font-medium text-slate-600 mb-1">Precio ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      formControlName="precio"
                      class="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>

                  <div class="sm:col-span-2">
                    <label class="block text-xs font-medium text-slate-600 mb-1">Stock *</label>
                    <input
                      type="number"
                      min="0"
                      formControlName="stock"
                      class="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>

                  <div class="sm:col-span-1 flex sm:justify-center sm:pt-6">
                    <button
                      type="button"
                      (click)="removeLote($index)"
                      [disabled]="lotesArray.length <= 1"
                      title="Eliminar fila"
                      class="text-rose-500 hover:text-rose-700 disabled:opacity-30 text-sm font-semibold px-2 py-1">
                      ✕
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              (click)="closed.emit()"
              class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition">
              Cancelar
            </button>
            <button
              type="submit"
              [disabled]="saving()"
              class="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition">
              {{ saving() ? 'Guardando...' : (producto ? 'Actualizar' : 'Crear Producto') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class ProductoFormModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productoService = inject(ProductoService);
  private readonly toast = inject(ToastService);

  @Input() producto: Producto | null = null;
  @Input() proveedores: Proveedor[] = [];
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.maxLength(50)]],
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    descripcion: ['', [Validators.maxLength(500)]],
    activo: [true],
    lotes: this.fb.array([])
  });

  get lotesArray(): FormArray {
    return this.form.controls.lotes as FormArray;
  }

  ngOnInit(): void {
    if (this.producto) {
      this.form.patchValue({
        codigo: this.producto.codigo,
        nombre: this.producto.nombre,
        descripcion: this.producto.descripcion,
        activo: this.producto.activo
      });
      this.producto.lotes.forEach((l) =>
        this.addLote(l.proveedorId, l.numeroLote, l.precio, l.stock)
      );
    } else {
      const defaultProvId = this.proveedores[0]?.id ?? 0;
      this.addLote(defaultProvId, '', 0, 0);
    }
  }

  addLote(proveedorId = this.proveedores[0]?.id ?? 0, numeroLote = '', precio = 0, stock = 0): void {
    this.lotesArray.push(
      this.fb.nonNullable.group({
        proveedorId: [proveedorId, [Validators.required, Validators.min(1)]],
        numeroLote: [numeroLote, [Validators.required, Validators.maxLength(50)]],
        precio: [precio, [Validators.required, Validators.min(0.01)]],
        stock: [stock, [Validators.required, Validators.min(0)]]
      })
    );
  }

  removeLote(index: number): void {
    if (this.lotesArray.length > 1) {
      this.lotesArray.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.warning('Por favor complete todos los campos obligatorios y verifique precios/stock.');
      return;
    }

    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      lotes: raw.lotes as ProductoLoteRequest[]
    };

    const request$ = this.producto
      ? this.productoService.update(this.producto.id, payload)
      : this.productoService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.producto ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.');
        this.saved.emit();
      },
      error: () => {
        this.saving.set(false);
      }
    });
  }
}
