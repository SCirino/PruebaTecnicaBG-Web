import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Proveedor, CreateProveedorRequest, UpdateProveedorRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProveedorService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/proveedores`;

  getAll(): Observable<Proveedor[]> {
    return this.http.get<Proveedor[]>(this.baseUrl);
  }

  create(payload: CreateProveedorRequest): Observable<Proveedor> {
    return this.http.post<Proveedor>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateProveedorRequest): Observable<Proveedor> {
    return this.http.put<Proveedor>(`${this.baseUrl}/${id}`, payload);
  }
}
