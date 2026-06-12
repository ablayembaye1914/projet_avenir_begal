import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { Tresorerie } from '../../core/models/models';

@Component({
  selector: 'app-tresorerie',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary-custom"></div></div>
    } @else if (data()) {
      <div class="row g-3 justify-content-center">
        <div class="col-12 col-md-8">
          <div class="solde-card mb-4">
            <div class="solde-label">Solde actuel de la caisse</div>
            <div class="solde-value" [class.negative]="data()!.soldeActuel < 0">
              {{ formatMoney(data()!.soldeActuel) }}
            </div>
            <div class="solde-formula">
              <span class="text-success">{{ formatMoney(data()!.totalRecettes) }}</span>
              <i class="bi bi-dash mx-2"></i>
              <span class="text-danger">{{ formatMoney(data()!.totalDepenses) }}</span>
              <i class="bi bi-equal mx-2"></i>
              <span class="fw-700">{{ formatMoney(data()!.soldeActuel) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3 justify-content-center">
        <div class="col-6 col-md-4">
          <div class="stat-card success">
            <div class="stat-icon success-icon"><i class="bi bi-arrow-down-circle"></i></div>
            <div class="stat-value">{{ formatMoney(data()!.totalRecettes) }}</div>
            <div class="stat-label">Total des recettes (cotisations)</div>
          </div>
        </div>
        <div class="col-6 col-md-4">
          <div class="stat-card danger">
            <div class="stat-icon danger-icon"><i class="bi bi-arrow-up-circle"></i></div>
            <div class="stat-value">{{ formatMoney(data()!.totalDepenses) }}</div>
            <div class="stat-label">Total des dépenses</div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .solde-card {
      background: linear-gradient(135deg, #1a6b3c 0%, #0f4525 100%);
      border-radius: 1rem;
      color: #fff;
      text-align: center;
      padding: 2.5rem 1.5rem;
      box-shadow: var(--shadow-lg);
    }
    .solde-label { font-size: .9rem; opacity: .8; margin-bottom: .5rem; }
    .solde-value {
      font-size: 3rem; font-weight: 800; letter-spacing: -.02em;
      &.negative { color: #ff8a80; }
    }
    .solde-formula {
      margin-top: 1rem; font-size: .9rem;
      background: rgba(255,255,255,.1);
      border-radius: .5rem;
      padding: .6rem 1rem;
      display: inline-block;
      span { color: #fff; }
      .text-success { color: #7ee2a8 !important; }
      .text-danger { color: #ff9b8e !important; }
    }
    @media (max-width: 576px) {
      .solde-value { font-size: 2rem; }
      .solde-formula { font-size: .75rem; }
    }
  `]
})
export class TresorerieComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  data = signal<Tresorerie | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    this.dashboardService.getTresorerie().subscribe({
      next: (res) => { this.data.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
  }
}
