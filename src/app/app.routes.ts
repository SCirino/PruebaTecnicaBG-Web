import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { ProductosComponent } from './features/productos/productos.component';
import { ProveedoresComponent } from './features/proveedores/proveedores.component';
import { AppLayoutComponent } from './shared/components/layout/app-layout.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'productos', component: ProductosComponent, data: { title: 'Productos' } },
      { path: 'proveedores', component: ProveedoresComponent, data: { title: 'Proveedores' } },
      { path: '', redirectTo: 'productos', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'productos' }
];
