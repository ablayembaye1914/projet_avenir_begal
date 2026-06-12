import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-decor">
        <div class="decor-pattern"></div>
        <div class="decor-content">
          <div class="decor-badge">
            <i class="bi bi-people-fill"></i>
          </div>
          <h1>L'Avenir de Bégal</h1>
          <p>Plateforme de gestion associative — membres, cotisations, dépenses et trésorerie réunis dans un seul espace.</p>
          <div class="decor-stats">
            <div class="decor-stat">
              <i class="bi bi-shield-check"></i>
              <span>Accès sécurisé par jeton JWT</span>
            </div>
            <div class="decor-stat">
              <i class="bi bi-phone"></i>
              <span>Paiement des cotisations via Wave</span>
            </div>
            <div class="decor-stat">
              <i class="bi bi-bar-chart-line"></i>
              <span>Suivi financier en temps réel</span>
            </div>
          </div>
        </div>
      </div>

      <div class="login-form-side">
        <div class="login-box">
          <div class="login-logo">
            <div class="brand-logo">AB</div>
          </div>
          <h2>Connexion</h2>
          <p class="login-sub">Entrez vos identifiants pour accéder à votre espace.</p>

          @if (errorMsg()) {
            <div class="alert-strip danger mb-3">
              <i class="bi bi-exclamation-triangle me-2"></i>{{ errorMsg() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label">Nom d'utilisateur</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-person"></i></span>
                <input type="text" class="form-control" formControlName="username" placeholder="Ex : admin" autocomplete="username">
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label">Mot de passe</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-lock"></i></span>
                <input [type]="showPassword() ? 'text' : 'password'" class="form-control"
                       formControlName="password" placeholder="••••••••" autocomplete="current-password">
                <button type="button" class="input-group-text bg-white cursor-pointer" (click)="showPassword.set(!showPassword())">
                  <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary w-100 py-2 fw-600" [disabled]="form.invalid || loading()">
              @if (loading()) {
                <span class="spinner-border spinner-border-sm me-2"></span>
              }
              Se connecter
            </button>
          </form>

          <div class="login-footer">
            <i class="bi bi-info-circle"></i>
            Compte par défaut : <strong>admin</strong> / <strong>Admin&#64;2024</strong>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex;
      min-height: 100vh;
      font-family: 'Segoe UI', sans-serif;
    }

    .login-decor {
      flex: 1.1;
      background: linear-gradient(135deg, #0f4525 0%, #1a6b3c 55%, #2a9455 100%);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      position: relative;
      overflow: hidden;
    }
    .decor-pattern {
      position: absolute; inset: 0;
      background-image:
        repeating-linear-gradient(45deg, rgba(255,255,255,.025) 0 2px, transparent 2px 40px),
        repeating-linear-gradient(-45deg, rgba(255,255,255,.025) 0 2px, transparent 2px 40px);
    }
    .decor-content {
      position: relative; z-index: 1;
      max-width: 440px;
    }
    .decor-badge {
      width: 64px; height: 64px;
      background: #c9860a;
      border-radius: 16px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.8rem;
      margin-bottom: 1.5rem;
      box-shadow: 0 8px 24px rgba(201,134,10,.4);
    }
    .decor-content h1 {
      font-size: 2.2rem; font-weight: 800; margin-bottom: .75rem;
      letter-spacing: -.01em;
    }
    .decor-content p {
      font-size: .95rem; opacity: .85; line-height: 1.6; margin-bottom: 2rem;
    }
    .decor-stats { display: flex; flex-direction: column; gap: .85rem; }
    .decor-stat {
      display: flex; align-items: center; gap: .75rem;
      font-size: .85rem; opacity: .9;
      i { font-size: 1.1rem; color: #f5b942; }
    }

    .login-form-side {
      flex: 1;
      display: flex; align-items: center; justify-content: center;
      background: #f7f5f0;
      padding: 2rem;
    }
    .login-box {
      width: 100%; max-width: 380px;
    }
    .login-logo { margin-bottom: 1.25rem; }
    .brand-logo {
      width: 52px; height: 52px;
      background: #1a6b3c;
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 800; font-size: 1.3rem;
    }
    .login-box h2 {
      font-weight: 700; font-size: 1.5rem; margin-bottom: .25rem; color: #1c2b1e;
    }
    .login-sub {
      font-size: .85rem; color: #6b7c6e; margin-bottom: 1.5rem;
    }
    .login-footer {
      margin-top: 1.5rem; font-size: .78rem; color: #6b7c6e;
      text-align: center;
      i { margin-right: .35rem; }
    }

    @media (max-width: 900px) {
      .login-decor { display: none; }
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  loading = signal(false);
  showPassword = signal(false);
  errorMsg = signal<string | null>(null);

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set(null);

    this.authService.login(this.form.value as any).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Connexion réussie');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.message || 'Identifiants invalides');
      }
    });
  }
}
