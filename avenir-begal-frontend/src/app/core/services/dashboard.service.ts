import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Dashboard, Tresorerie } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}

  getDashboard(): Observable<ApiResponse<Dashboard>> {
    return this.http.get<ApiResponse<Dashboard>>(`${environment.apiUrl}/dashboard`);
  }

  getTresorerie(): Observable<ApiResponse<Tresorerie>> {
    return this.http.get<ApiResponse<Tresorerie>>(`${environment.apiUrl}/tresorerie`);
  }
}
