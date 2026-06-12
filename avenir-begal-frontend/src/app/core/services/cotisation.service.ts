import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Cotisation, SuiviCotisation, ConfigCotisation } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CotisationService {
  private base = `${environment.apiUrl}/cotisations`;

  constructor(private http: HttpClient) {}

  initierPaiement(membreId: number, mois: number, annee: number, numeroPayeur: string): Observable<ApiResponse<Cotisation>> {
    return this.http.post<ApiResponse<Cotisation>>(`${this.base}/initier/${membreId}`, {
      mois, annee, numeroPayeur
    });
  }

  getAll(): Observable<ApiResponse<Cotisation[]>> {
    return this.http.get<ApiResponse<Cotisation[]>>(this.base);
  }

  getByMembre(membreId: number): Observable<ApiResponse<Cotisation[]>> {
    return this.http.get<ApiResponse<Cotisation[]>>(`${this.base}/membre/${membreId}`);
  }

  getSuivi(mois: number, annee: number): Observable<ApiResponse<SuiviCotisation>> {
    return this.http.get<ApiResponse<SuiviCotisation>>(`${this.base}/suivi`, {
      params: { mois, annee }
    });
  }

  getConfig(): Observable<ApiResponse<ConfigCotisation>> {
    return this.http.get<ApiResponse<ConfigCotisation>>(`${this.base}/config`);
  }

  setConfig(montantMensuel: number): Observable<ApiResponse<ConfigCotisation>> {
    return this.http.post<ApiResponse<ConfigCotisation>>(`${this.base}/config`, { montantMensuel });
  }
}
