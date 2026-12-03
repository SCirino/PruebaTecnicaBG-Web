import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 px-4 py-12">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 border border-slate-100">
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-xl mb-3 shadow-md">
            IN
          </div>
          <h1 class="text-2xl font-bold text-slate-900">Sistema de Inventario</h1>
          <p class="text-sm text-slate-500 mt-1">Inicie sesión para gestionar productos y lotes</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Usuario</label>
            <input
              type="text"
              formControlName="username"
              placeholder="Ej. admin"
              class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition"
              [class.border-rose-400]="form.controls.username.invalid && form.controls.username.touched" />
            @if (form.controls.username.invalid && form.controls.username.touched) {
              <p class="text-xs text-rose-600 mt-1">El nombre de usuario es requerido.</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Contraseña</label>
            <input
              type="password"
              formControlName="password"
              placeholder="••••••••"
              class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition"
              [class.border-rose-400]="form.controls.password.invalid && form.controls.password.touched" />
            @if (form.controls.password.invalid && form.controls.password.touched) {
              <p class="text-xs text-rose-600 mt-1">La contraseña es requerida.</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2">
            @if (loading()) {
              <span class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>Validando...</span>
            } @else {
              <span>Ingresar</span>
            }
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500 flex flex-col gap-1">
          <p class="font-medium text-slate-600">Credenciales de prueba (clic para usar):</p>
          <button type="button" (click)="usarCredenciales('admin', 'Admin123!')" class="text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 transition">
            Admin: <code class="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">admin</code> / <code class="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">Admin123!</code>
          </button>
          <button type="button" (click)="usarCredenciales('operador', 'Operador123!')" class="text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 transition">
            Operador: <code class="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">operador</code> / <code class="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">Operador123!</code>
          </button>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly loading = signal(false);

  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  usarCredenciales(usuario: string, clave: string): void {
    this.form.setValue({ username: usuario, password: clave });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.success(`Bienvenido, ${res.usuario.username}`);
        this.router.navigate(['/productos']);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
