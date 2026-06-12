import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar" [class.open]="sidebarOpen()">
      <div class="sidebar-brand">
        <div class="brand-logo">AB</div>
        <div class="brand-name">L'Avenir de Bégal</div>
        <div class="brand-sub">Gestion associative</div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section-label">Général</div>
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
          <i class="bi bi-grid-1x2"></i> Tableau de bord
        </a>

        <div class="nav-section-label">Membres &amp; Cotisations</div>
        @if (authService.isAdmin()) {
          <a routerLink="/membres" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
            <i class="bi bi-people"></i> Membres
          </a>
        }
        <a routerLink="/cotisations" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
          <i class="bi bi-wallet2"></i> Cotisations
        </a>
        @if (authService.isAdmin()) {
          <a routerLink="/suivi-cotisations" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
            <i class="bi bi-clipboard-check"></i> Suivi mensuel
          </a>
        }

        <div class="nav-section-label">Finances</div>
        <a routerLink="/depenses" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
          <i class="bi bi-cash-stack"></i> Dépenses
        </a>
        <a routerLink="/tresorerie" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
          <i class="bi bi-bank2"></i> Trésorerie
        </a>

        @if (authService.isAdmin()) {
          <div class="nav-section-label">Administration</div>
          <a routerLink="/parametres" routerLinkActive="active" class="nav-item" (click)="closeSidebar()">
            <i class="bi bi-gear"></i> Paramètres
          </a>
        }
      </nav>

      <div class="sidebar-footer">
        <div class="user-info">
          <div class="avatar">{{ initials() }}</div>
          <div>
            <div class="user-name">{{ authService.currentUser()?.prenom }} {{ authService.currentUser()?.nom }}</div>
            <div class="user-role">{{ authService.isAdmin() ? 'Administrateur' : 'Membre' }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="main-layout">
      <div class="topbar">
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-light d-md-none" (click)="toggleSidebar()">
            <i class="bi bi-list"></i>
          </button>
          <span class="topbar-title">{{ pageTitle() }}</span>
        </div>
        <div class="topbar-actions">
          <span class="d-none d-md-inline text-muted small">
            <i class="bi bi-calendar3 me-1"></i>{{ today | date:'EEEE d MMMM yyyy':'':'fr' }}
          </span>
          <button class="btn btn-sm btn-outline-primary" (click)="logout()">
            <i class="bi bi-box-arrow-right me-1"></i> Déconnexion
          </button>
        </div>
      </div>

      <div class="page-content">
        <router-outlet></router-outlet>
      </div>
    </div>

    @if (sidebarOpen()) {
      <div class="sidebar-backdrop d-md-none" (click)="closeSidebar()"></div>
    }
  `,
  styles: [`
    .sidebar-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.4);
      z-index: 999;
    }
  `]
})
export class LayoutComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  today = new Date();
  sidebarOpen = signal(false);

  initials(): string {
    const u = this.authService.currentUser();
    if (!u) return '?';
    return `${u.prenom?.[0] ?? ''}${u.nom?.[0] ?? ''}`.toUpperCase();
  }

  pageTitle(): string {
    const url = this.router.url;
    const titles: Record<string, string> = {
      '/dashboard': 'Tableau de bord',
      '/membres': 'Gestion des membres',
      '/cotisations': 'Cotisations',
      '/suivi-cotisations': 'Suivi mensuel des cotisations',
      '/depenses': 'Gestion des dépenses',
      '/tresorerie': 'Trésorerie',
      '/parametres': 'Paramètres'
    };
    return titles[url] || 'L\'Avenir de Bégal';
  }

  toggleSidebar(): void { this.sidebarOpen.set(!this.sidebarOpen()); }
  closeSidebar(): void { this.sidebarOpen.set(false); }

  logout(): void { this.authService.logout(); }
}
