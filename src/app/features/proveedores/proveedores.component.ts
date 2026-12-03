import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ProveedorService } from '../../core/services/proveedor.service';
import { ToastService } from '../../core/services/toast.service';
import { Proveedor } from '../../core/models/models';
import { DataTableCellDirective, DataTableColumn, DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { AppFilterPanelComponent, FilterField, FilterValues } from '../../shared/components/filter-panel/app-filter-panel.component';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { AppSkeletonComponent } from '../../shared/components/skeleton/app-skeleton.component';
import { ProveedorFormModalComponent } from './proveedor-form-modal.component';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [
    CommonModule,
    DataTableComponent,
    DataTableCellDirective,
    AppIconComponent,
    AppSkeletonComponent,
    AppFilterPanelComponent,
    ProveedorFormModalComponent
  ],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-bold text-slate-900">Proveedores</h2>
          <p class="text-sm text-slate-500">Registre y actualice los proveedores que suministran los lotes de productos.</p>
        </div>
        @if (auth.esAdmin()) {
        <button
          type="button"
          (click)="openCreate()"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition">
          <app-icon name="plus" class="w-4 h-4" />
          Nuevo proveedor
        </button>
        }
      </div>

      <app-filter-panel
        [fields]="campos"
        (search)="filtros.set($event)"
        (clear)="filtros.set({})" />

      <p class="text-xs font-medium text-slate-500">{{ filtrados().length }} de {{ proveedores().length }} proveedores</p>

      @if (loading()) {
        <app-skeleton [rows]="5" [columns]="5" />
      } @else {
        <app-data-table
          [columns]="columnas"
          [rows]="filtrados()"
          [emptyMessage]="hayFiltros() ? 'No hay proveedores que coincidan con los filtros.' : 'Aún no hay proveedores registrados.'">
          <ng-template dtCell="ruc" let-prov>
            <span class="font-mono text-xs text-slate-700">{{ prov.ruc }}</span>
          </ng-template>

          <ng-template dtCell="activo" let-prov>
            <span
              class="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
              [ngClass]="prov.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'">
              {{ prov.activo ? 'Activo' : 'Inactivo' }}
            </span>
          </ng-template>

          <ng-template dtCell="acciones" let-prov>
            <div class="flex justify-end gap-2">
              @if (auth.esAdmin()) {
              <button
                type="button"
                (click)="openEdit(prov)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 font-medium text-xs transition">
                <app-icon name="pencil" class="w-4 h-4" />
                Editar
              </button>
              <button
                type="button"
                (click)="toggleActivo(prov)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white font-medium text-xs transition"
                [ngClass]="prov.activo ? 'border-rose-200 text-rose-700 hover:bg-rose-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'">
                <app-icon name="power" class="w-4 h-4" />
                {{ prov.activo ? 'Desactivar' : 'Activar' }}
              </button>
              }
            </div>
          </ng-template>
        </app-data-table>
      }

      @if (showModal()) {
        <app-proveedor-form-modal
          [proveedor]="selected()"
          (closed)="showModal.set(false)"
          (saved)="onSaved()" />
      }
    </div>
  `
})
export class ProveedoresComponent implements OnInit {
  private readonly proveedorService = inject(ProveedorService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly proveedores = signal<Proveedor[]>([]);
  readonly loading = signal(false);
  readonly showModal = signal(false);
  readonly selected = signal<Proveedor | null>(null);
  readonly filtros = signal<FilterValues>({});

  readonly hayFiltros = computed(() => Object.keys(this.filtros()).length > 0);

  readonly filtrados = computed(() => {
    const condiciones = Object.entries(this.filtros());
    if (!condiciones.length) return this.proveedores();
    return this.proveedores().filter((p) =>
      condiciones.every(([key, valor]) =>
        String(p[key as keyof Proveedor] ?? '').toLowerCase().includes(valor.toLowerCase())
      )
    );
  });

  readonly campos: FilterField[] = [
    { key: 'nombre', label: 'Nombre', placeholder: 'Ingrese nombre' },
    { key: 'ruc', label: 'RUC', placeholder: 'Ingrese RUC' },
    { key: 'contacto', label: 'Contacto', placeholder: 'Ingrese contacto' },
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

  readonly columnas: DataTableColumn[] = [
    { key: 'nombre', header: 'Nombre' },
    { key: 'ruc', header: 'RUC' },
    { key: 'contacto', header: 'Contacto' },
    { key: 'activo', header: 'Estado', align: 'center' },
    { key: 'acciones', header: 'Acciones', align: 'right' }
  ];

  ngOnInit(): void {
    this.loadProveedores();
  }

  loadProveedores(): void {
    this.loading.set(true);
    this.proveedorService.getAll().subscribe({
      next: (data) => {
        this.proveedores.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.selected.set(null);
    this.showModal.set(true);
  }

  openEdit(prov: Proveedor): void {
    this.selected.set(prov);
    this.showModal.set(true);
  }

  onSaved(): void {
    this.showModal.set(false);
    this.loadProveedores();
  }

  toggleActivo(prov: Proveedor): void {
    this.proveedorService.update(prov.id, {
      nombre: prov.nombre,
      ruc: prov.ruc,
      contacto: prov.contacto,
      activo: !prov.activo
    }).subscribe({
      next: () => {
        this.toast.success(prov.activo ? 'Proveedor desactivado correctamente.' : 'Proveedor activado correctamente.');
        this.loadProveedores();
      }
    });
  }
}
