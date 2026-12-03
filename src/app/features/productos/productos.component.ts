import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ProductoService } from '../../core/services/producto.service';
import { ProveedorService } from '../../core/services/proveedor.service';
import { ToastService } from '../../core/services/toast.service';
import { Producto, Proveedor } from '../../core/models/models';
import { ProductoFormModalComponent } from './producto-form-modal.component';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductoFormModalComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50">
      <!-- Navbar -->
      <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
              IN
            </div>
            <div>
              <h1 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">Inventario de Productos</h1>
              <p class="text-xs text-slate-500 hidden sm:block">Gestión multi-proveedor y control de lotes</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span class="text-xs sm:text-sm text-slate-600 hidden sm:inline">
              Hola, <strong class="text-slate-900">{{ authService.currentUser()?.username }}</strong>
            </span>
            <button
              type="button"
              (click)="authService.logout()"
              class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs sm:text-sm font-medium text-slate-700 transition">
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <!-- Toolbar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onSearchChange()"
              placeholder="Buscar por código, nombre, proveedor o lote..."
              class="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none shadow-sm" />
            @if (searchTerm) {
              <button
                type="button"
                (click)="searchTerm = ''; onSearchChange()"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs">
                ✕
              </button>
            }
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="exportCsv()"
              [disabled]="productos().length === 0"
              class="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-sm font-medium shadow-sm transition">
              Exportar CSV
            </button>
            <button
              type="button"
              (click)="openCreateModal()"
              class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2">
              <span>+ Nuevo Producto</span>
            </button>
          </div>
        </div>

        <!-- Loading State -->
        @if (loading()) {
          <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
            Cargando inventario...
          </div>
        } @else if (productos().length === 0) {
          <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p class="text-slate-600 font-medium">No se encontraron productos</p>
            <p class="text-xs text-slate-400 mt-1">Intente con otro término de búsqueda o cree un nuevo producto.</p>
          </div>
        } @else {
          <!-- Desktop Table -->
          <div class="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th class="py-3.5 px-4">Código / Producto</th>
                  <th class="py-3.5 px-4">Proveedores, Lotes, Precios y Stock</th>
                  <th class="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-sm">
                @for (prod of productos(); track prod.id) {
                  <tr class="hover:bg-slate-50/70 transition align-top">
                    <td class="py-4 px-4 w-1/3">
                      <span class="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold mb-1">
                        {{ prod.codigo }}
                      </span>
                      <p class="font-semibold text-slate-900">{{ prod.nombre }}</p>
                      @if (prod.descripcion) {
                        <p class="text-xs text-slate-500 mt-0.5 line-clamp-2">{{ prod.descripcion }}</p>
                      }
                    </td>
                    <td class="py-4 px-4">
                      <div class="space-y-1.5">
                        @for (lote of prod.lotes; track lote.id) {
                          <div
                            class="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg border text-xs"
                            [ngClass]="lote.precio === getBestPrice(prod) ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-200/80'">
                            <div class="flex items-center gap-2">
                              <span class="font-medium text-slate-800">{{ lote.proveedorNombre }}</span>
                              @if (lote.precio === getBestPrice(prod) && prod.lotes.length > 1) {
                                <span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                                  Mejor precio
                                </span>
                              }
                            </div>
                            <div class="flex items-center gap-3">
                              <span class="text-slate-500">Lote: <strong class="text-slate-700">{{ lote.numeroLote }}</strong></span>
                              <span class="text-emerald-700 font-semibold">\${{ lote.precio | number:'1.2-2' }}</span>
                              <span
                                class="px-2 py-0.5 rounded-full font-medium"
                                [ngClass]="lote.stock < 5 ? 'bg-rose-100 text-rose-700' : (lote.stock < 10 ? 'bg-amber-100 text-amber-800' : 'bg-slate-200/70 text-slate-700')">
                                Stock: {{ lote.stock }}
                              </span>
                            </div>
                          </div>
                        }
                      </div>
                    </td>
                    <td class="py-4 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openEditModal(prod)"
                        class="px-3 py-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 font-medium text-xs transition mr-1">
                        Editar
                      </button>
                      <button
                        type="button"
                        (click)="confirmDelete(prod)"
                        class="px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-medium text-xs transition">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Mobile Cards -->
          <div class="md:hidden space-y-4">
            @for (prod of productos(); track prod.id) {
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold">
                      {{ prod.codigo }}
                    </span>
                    <h3 class="font-semibold text-slate-900 mt-1">{{ prod.nombre }}</h3>
                    @if (prod.descripcion) {
                      <p class="text-xs text-slate-500 mt-0.5">{{ prod.descripcion }}</p>
                    }
                  </div>
                </div>

                <div class="space-y-1.5">
                  @for (lote of prod.lotes; track lote.id) {
                    <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex flex-col gap-1">
                      <div class="flex justify-between font-medium text-slate-800">
                        <span>{{ lote.proveedorNombre }}</span>
                        <span class="text-emerald-700 font-semibold">\${{ lote.precio | number:'1.2-2' }}</span>
                      </div>
                      <div class="flex justify-between text-slate-500">
                        <span>Lote: {{ lote.numeroLote }}</span>
                        <span>Stock: {{ lote.stock }}</span>
                      </div>
                    </div>
                  }
                </div>

                <div class="pt-2 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    (click)="openEditModal(prod)"
                    class="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-medium text-xs">
                    Editar
                  </button>
                  <button
                    type="button"
                    (click)="confirmDelete(prod)"
                    class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-medium text-xs">
                    Eliminar
                  </button>
                </div>
              </div>
            }
          </div>

          <!-- Pagination -->
          @if (totalCount() > pageSize) {
            <div class="flex items-center justify-between pt-2 text-xs sm:text-sm text-slate-600">
              <span>Mostrando {{ productos().length }} de {{ totalCount() }} productos</span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  [disabled]="page() <= 1"
                  (click)="changePage(page() - 1)"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 hover:bg-slate-50">
                  Anterior
                </button>
                <span class="font-medium">Página {{ page() }}</span>
                <button
                  type="button"
                  [disabled]="page() * pageSize >= totalCount()"
                  (click)="changePage(page() + 1)"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 hover:bg-slate-50">
                  Siguiente
                </button>
              </div>
            </div>
          }
        }
      </main>

      <!-- Modal Form -->
      @if (showModal()) {
        <app-producto-form-modal
          [producto]="selectedProducto()"
          [proveedores]="proveedores()"
          (closed)="showModal.set(false)"
          (saved)="onSaved()" />
      }

      <!-- Modal Confirmación Eliminar -->
      @if (productoToDelete()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 class="text-lg font-bold text-slate-900">Confirmar eliminación</h3>
            <p class="text-sm text-slate-600">
              ¿Está seguro de eliminar el producto
              <strong class="text-slate-900">{{ productoToDelete()?.nombre }}</strong>
              ({{ productoToDelete()?.codigo }})? Esta acción no se puede deshacer.
            </p>
            <div class="flex justify-end gap-3 pt-2">
              <button
                type="button"
                (click)="productoToDelete.set(null)"
                class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium">
                Cancelar
              </button>
              <button
                type="button"
                (click)="executeDelete()"
                class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class ProductosComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly productoService = inject(ProductoService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly toast = inject(ToastService);

  readonly productos = signal<Producto[]>([]);
  readonly proveedores = signal<Proveedor[]>([]);
  readonly loading = signal(false);
  readonly totalCount = signal(0);
  readonly page = signal(1);
  readonly pageSize = 10;

  readonly showModal = signal(false);
  readonly selectedProducto = signal<Producto | null>(null);
  readonly productoToDelete = signal<Producto | null>(null);

  searchTerm = '';
  private searchTimeout?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.loadProveedores();
    this.loadProductos();
  }

  loadProveedores(): void {
    this.proveedorService.getAll().subscribe({
      next: (data) => this.proveedores.set(data)
    });
  }

  loadProductos(): void {
    this.loading.set(true);
    this.productoService.getAll(this.searchTerm, this.page(), this.pageSize).subscribe({
      next: (res) => {
        this.productos.set(res.items);
        this.totalCount.set(res.totalCount);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.page.set(1);
      this.loadProductos();
    }, 300);
  }

  changePage(newPage: number): void {
    this.page.set(newPage);
    this.loadProductos();
  }

  openCreateModal(): void {
    this.selectedProducto.set(null);
    this.showModal.set(true);
  }

  openEditModal(producto: Producto): void {
    this.selectedProducto.set(producto);
    this.showModal.set(true);
  }

  onSaved(): void {
    this.showModal.set(false);
    this.loadProductos();
  }

  confirmDelete(producto: Producto): void {
    this.productoToDelete.set(producto);
  }

  executeDelete(): void {
    const producto = this.productoToDelete();
    if (!producto) return;

    this.productoService.delete(producto.id).subscribe({
      next: () => {
        this.productoToDelete.set(null);
        this.toast.success('Producto eliminado correctamente.');
        this.loadProductos();
      },
      error: () => {
        this.productoToDelete.set(null);
      }
    });
  }

  getBestPrice(producto: Producto): number {
    if (!producto.lotes.length) return 0;
    return Math.min(...producto.lotes.map((l) => l.precio));
  }

  exportCsv(): void {
    const rows = [
      ['Codigo', 'Nombre', 'Proveedor', 'NumeroLote', 'Precio', 'Stock']
    ];
    for (const p of this.productos()) {
      for (const l of p.lotes) {
        rows.push([
          p.codigo,
          `"${p.nombre.replace(/"/g, '""')}"`,
          `"${l.proveedorNombre.replace(/"/g, '""')}"`,
          l.numeroLote,
          l.precio.toFixed(2),
          l.stock.toString()
        ]);
      }
    }
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventario_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
