import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, Utilisateur, CreateUtilisateurRequest
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class MembreService {
  private base = `${environment.apiUrl}/membres`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Utilisateur[]>> {
    return this.http.get<ApiResponse<Utilisateur[]>>(this.base);
  }

  getById(id: number): Observable<ApiResponse<Utilisateur>> {
    return this.http.get<ApiResponse<Utilisateur>>(`${this.base}/${id}`);
  }

  create(payload: CreateUtilisateurRequest): Observable<ApiResponse<Utilisateur>> {
    return this.http.post<ApiResponse<Utilisateur>>(this.base, payload);
  }

  update(id: number, payload: Partial<CreateUtilisateurRequest>): Observable<ApiResponse<Utilisateur>> {
    return this.http.put<ApiResponse<Utilisateur>>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${id}`);
  }
}
