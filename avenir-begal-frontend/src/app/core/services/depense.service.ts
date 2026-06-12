import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Depense, CreateDepenseRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DepenseService {
  private base = `${environment.apiUrl}/depenses`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Depense[]>> {
    return this.http.get<ApiResponse<Depense[]>>(this.base);
  }

  getById(id: number): Observable<ApiResponse<Depense>> {
    return this.http.get<ApiResponse<Depense>>(`${this.base}/${id}`);
  }

  create(payload: CreateDepenseRequest): Observable<ApiResponse<Depense>> {
    return this.http.post<ApiResponse<Depense>>(this.base, payload);
  }

  update(id: number, payload: CreateDepenseRequest): Observable<ApiResponse<Depense>> {
    return this.http.put<ApiResponse<Depense>>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${id}`);
  }
}
