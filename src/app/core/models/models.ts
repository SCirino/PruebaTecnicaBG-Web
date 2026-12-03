export interface Usuario {
  id: number;
  username: string;
  email: string;
  rol: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  expiracion: string;
  usuario: Usuario;
}

export interface ProductoLote {
  id: number;
  proveedorId: number;
  proveedorNombre: string;
  numeroLote: string;
  precio: number;
  stock: number;
  fechaActualizacion: string;
}

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  activo: boolean;
  fechaCreacion: string;
  lotes: ProductoLote[];
}

export interface ProductoLoteRequest {
  proveedorId: number;
  numeroLote: string;
  precio: number;
  stock: number;
}

export interface CreateProductoRequest {
  codigo: string;
  nombre: string;
  descripcion: string;
  lotes: ProductoLoteRequest[];
}

export interface UpdateProductoRequest {
  codigo: string;
  nombre: string;
  descripcion: string;
  activo: boolean;
  lotes: ProductoLoteRequest[];
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface NavItem {
  label: string;
  route: string;
  icon: IconName;
}

export type IconName =
  | 'box'
  | 'truck'
  | 'pencil'
  | 'trash'
  | 'plus'
  | 'logout'
  | 'menu'
  | 'chevron-left'
  | 'chevron-right'
  | 'power'
  | 'filter'
  | 'search'
  | 'chevron-down'
  | 'chevron-up';

export interface UpdateProveedorRequest {
  nombre: string;
  ruc: string;
  contacto: string;
  activo: boolean;
}

export interface Proveedor {
  id: number;
  nombre: string;
  ruc: string;
  contacto: string;
  activo: boolean;
}

export interface CreateProveedorRequest {
  nombre: string;
  ruc: string;
  contacto: string;
}
