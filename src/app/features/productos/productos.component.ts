import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ProductoService } from '../../core/services/producto.service';
import { ProveedorService } from '../../core/services/proveedor.service';
import { ToastService } from '../../core/services/toast.service';
import { Producto, ProductoLote, Proveedor, UpdateProductoRequest } from '../../core/models/models';
import { DataTableCellDirective, DataTableColumn, DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { AppSkeletonComponent } from '../../shared/components/skeleton/app-skeleton.component';
import { AppFilterPanelComponent, FilterField, FilterValues } from '../../shared/components/filter-panel/app-filter-panel.component';
import { ProductoFormModalComponent } from './producto-form-modal.component';

export interface ProductoFila {
  producto: Producto;
  lote: ProductoLote | null;
  mejorPrecio: boolean;
}

function claseStock(stock: number | undefined): string {
  if (stock === undefined) return '';
  if (stock <= 1) return 'bg-rose-100';
  if (stock === 5) return 'bg-amber-100';
  return '';
}

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, ProductoFormModalComponent, DataTableComponent, DataTableCellDirective, AppIconComponent, AppSkeletonComponent, AppFilterPanelComponent],
  template: `
    <div class="space-y-6">
        <!-- Toolbar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-end gap-4">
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

        <app-filter-panel
          [fields]="campos"
          (search)="onFiltrar($event)"
          (clear)="onLimpiar()" />

        <!-- Stats -->
        @if (!loading() && productos().length > 0) {
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-medium text-slate-500 uppercase tracking-wide">Productos</p>
              <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ totalCount() }}</p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-medium text-slate-500 uppercase tracking-wide">Lotes en esta página</p>
              <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ totalLotes }}</p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-medium text-slate-500 uppercase tracking-wide">Stock en esta página</p>
              <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ totalStock }}</p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-medium text-slate-500 uppercase tracking-wide">Proveedores</p>
              <p class="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{{ proveedores().length }}</p>
            </div>
          </div>
        }

        <!-- Loading State -->
        @if (loading()) {
          <app-skeleton [rows]="5" [columns]="6" />
        } @else if (productos().length === 0) {
          <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p class="text-slate-600 font-medium">No se encontraron productos</p>
            <p class="text-xs text-slate-400 mt-1">Intente con otro término de búsqueda o cree un nuevo producto.</p>
          </div>
        } @else {
          <!-- Desktop Table -->
          <div class="hidden md:block">
            <app-data-table
              [columns]="columnas"
              [rows]="filas()"
              [rowKey]="filaKey"
              [groupKey]="grupoKey"
              [cellClass]="filaClase"
              emptyMessage="No se encontraron productos.">
              <ng-template dtCell="producto" let-fila>
                <span class="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold">{{ fila.producto.codigo }}</span>
                <p class="font-semibold text-slate-900 mt-1">{{ fila.producto.nombre }}</p>
              </ng-template>

              <ng-template dtCell="proveedor" let-fila>
                @if (fila.lote) {
                  <span class="text-slate-800">{{ fila.lote.proveedorNombre }}</span>
                  @if (fila.mejorPrecio) {
                    <span class="ml-2 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[10px]">Mejor precio</span>
                  }
                } @else {
                  <span class="text-xs italic text-slate-400">Sin lotes registrados</span>
                }
              </ng-template>

              <ng-template dtCell="lote" let-fila>
                @if (fila.lote) {
                  <span class="font-mono text-xs text-slate-700">{{ fila.lote.numeroLote }}</span>
                }
              </ng-template>

              <ng-template dtCell="precio" let-fila>
                @if (fila.lote) {
                  <span class="tabular-nums font-semibold text-slate-900">\${{ fila.lote.precio | number:'1.2-2' }}</span>
                }
              </ng-template>

              <ng-template dtCell="stock" let-fila>
                @if (fila.lote; as lote) {
                  
                  <span
                    class="inline-block min-w-[2.5rem] px-2 py-0.5 rounded-full text-xs font-medium tabular-nums"
                    [ngClass]="lote.stock < 5 ? 'bg-rose-100 text-rose-700' : (lote.stock < 10 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700')">
                    {{ lote.stock }}
                  </span>
                }
              </ng-template>

              <ng-template dtCell="estado" let-fila>
                @if (fila.lote || fila.producto.lotes.length === 0) {
                  <span
                    class="inline-block px-2 py-0.5 rounded-full text-xs font-medium tabular-nums"
                    [ngClass]="fila.producto.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'">
                    {{ fila.producto.activo ? '1 · Activo' : '0 · Inactivo' }}
                  </span>
                }
              </ng-template>

              <ng-template dtCell="acciones" let-fila>
                <div class="flex justify-end gap-2">
                  @if (auth.esAdmin()) {
                  <button type="button" (click)="openEditModal(fila.producto)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 font-medium text-xs transition">
                    <app-icon name="pencil" class="w-4 h-4" />
                    Editar
                  </button>
                  <button type="button" (click)="toggleActivo(fila.producto)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white font-medium text-xs transition"
                    [ngClass]="fila.producto.activo ? 'border-rose-200 text-rose-700 hover:bg-rose-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'">
                    <app-icon name="power" class="w-4 h-4" />
                    {{ fila.producto.activo ? 'Desactivar' : 'Activar' }}
                  </button>
                  }
                </div>
              </ng-template>
            </app-data-table>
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
                  @if (auth.esAdmin()) {
                  <button
                    type="button"
                    (click)="openEditModal(prod)"
                    class="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-medium text-xs">
                    Editar
                  </button>
                  <button
                    type="button"
                    (click)="toggleActivo(prod)"
                    class="px-3 py-1.5 rounded-lg font-medium text-xs"
                    [ngClass]="prod.activo ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'">
                    {{ prod.activo ? 'Desactivar' : 'Activar' }}
                  </button>
                  }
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
      <!-- Modal Form -->
      @if (showModal()) {
        <app-producto-form-modal
          [producto]="selectedProducto()"
          [proveedores]="proveedores()"
          (closed)="showModal.set(false)"
          (saved)="onSaved()" />
      }
    </div>
  `
})
export class ProductosComponent implements OnInit {
  private readonly productoService = inject(ProductoService);
  readonly auth = inject(AuthService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly toast = inject(ToastService);

  readonly productos = signal<Producto[]>([]);
  readonly filas = computed<ProductoFila[]>(() =>
    this.productos().flatMap((producto): ProductoFila[] => {
      if (!producto.lotes.length) {
        return [{ producto, lote: null, mejorPrecio: false }];
      }
      const mejor = this.getBestPrice(producto);
      return producto.lotes.map((lote) => ({
        producto,
        lote,
        mejorPrecio: producto.lotes.length > 1 && lote.precio === mejor
      }));
    })
  );
  readonly filaKey = (fila: ProductoFila): unknown => fila.lote?.id ?? `p-${fila.producto.id}`;
  readonly grupoKey = (fila: ProductoFila): unknown => fila.producto.id;
  readonly filaClase = (fila: ProductoFila): string => claseStock(this.stockMinimo(fila.producto));
  stockMinimo(producto: Producto): number | undefined {
    return producto.lotes.length ? Math.min(...producto.lotes.map((l) => l.stock)) : undefined;
  }
  readonly columnas: DataTableColumn[] = [
    { key: 'producto', header: 'Producto', grouped: true },
    { key: 'proveedor', header: 'Proveedor' },
    { key: 'lote', header: 'Lote' },
    { key: 'precio', header: 'Precio', align: 'right' },
    { key: 'stock', header: 'Stock', align: 'center' },
    { key: 'estado', header: 'Estado', align: 'center', grouped: true },
    { key: 'acciones', header: 'Acciones', align: 'right', grouped: true }
  ];
  readonly proveedores = signal<Proveedor[]>([]);
  readonly loading = signal(false);
  readonly totalCount = signal(0);
  readonly page = signal(1);
  readonly pageSize = 10;

  readonly showModal = signal(false);
  readonly selectedProducto = signal<Producto | null>(null);

  filtros: Record<string, string> = {};

  readonly campos: FilterField[] = [
    { key: 'codigo', label: 'Código', placeholder: 'Ingrese código' },
    { key: 'nombre', label: 'Nombre', placeholder: 'Ingrese nombre' },
    { key: 'proveedor', label: 'Proveedor', placeholder: 'Ingrese proveedor' },
    { key: 'lote', label: 'Lote', placeholder: 'Ingrese lote' },
    {
      key: 'activo',
      label: 'Estado',
      type: 'select',
      options: [
        { value: 'true', label: 'Activo' },
        { value: 'false', label: 'Inactivo' }
      ]
    }
  ];

  ngOnInit(): void {
    this.loadProveedores();
    this.loadProductos();
  }

  loadProveedores(): void {
    this.proveedorService.getAll().subscribe({
      next: (data) => this.proveedores.set(data.filter((p) => p.activo))
    });
  }

  loadProductos(): void {
    this.loading.set(true);
    this.productoService.getAll(this.filtros, this.page(), this.pageSize).subscribe({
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

  onFiltrar(values: FilterValues): void {
    this.filtros = values;
    this.page.set(1);
    this.loadProductos();
  }

  onLimpiar(): void {
    this.filtros = {};
    this.page.set(1);
    this.loadProductos();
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

  toggleActivo(producto: Producto): void {
    const payload: UpdateProductoRequest = {
      codigo: producto.codigo,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      activo: !producto.activo,
      lotes: producto.lotes.map((l) => ({
        proveedorId: l.proveedorId,
        numeroLote: l.numeroLote,
        precio: l.precio,
        stock: l.stock
      }))
    };

    this.productoService.update(producto.id, payload).subscribe({
      next: () => {
        this.toast.success(payload.activo ? 'Producto activado correctamente.' : 'Producto desactivado correctamente.');
        this.loadProductos();
      }
    });
  }

  getBestPrice(producto: Producto): number {
    if (!producto.lotes.length) return 0;
    return Math.min(...producto.lotes.map((l) => l.precio));
  }

  get totalLotes(): number {
    return this.productos().reduce((acc, p) => acc + p.lotes.length, 0);
  }

  get totalStock(): number {
    return this.productos().reduce((acc, p) => acc + p.lotes.reduce((s, l) => s + l.stock, 0), 0);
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
