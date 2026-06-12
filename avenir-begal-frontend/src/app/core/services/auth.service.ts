import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponse, LoginRequest } from '../models/models';

const STORAGE_KEY = 'avenirbegal_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authState = signal<AuthResponse | null>(this.loadFromStorage());

  currentUser = computed(() => this.authState());
  isAuthenticated = computed(() => !!this.authState());
  isAdmin = computed(() => this.authState()?.role === 'ROLE_ADMIN');

  constructor(private http: HttpClient, private router: Router) {}

  private loadFromStorage(): AuthResponse | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  login(payload: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/login`, payload)
      .pipe(tap(res => {
        if (res.success) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
          this.authState.set(res.data);
        }
      }));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.authState.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.authState()?.token ?? null;
  }
}
