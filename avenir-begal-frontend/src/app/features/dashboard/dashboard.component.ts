import { Component, OnInit, inject, signal, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { Dashboard } from '../../core/models/models';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Welcome -->
    <div class="welcome-strip mb-4">
      <div>
        <h4 class="mb-1">Bonjour, {{ authService.currentUser()?.prenom }} 👋</h4>
        <p class="text-muted mb-0 small">Voici un aperçu de la situation de l'association.</p>
      </div>
      <div class="welcome-icon"><i class="bi bi-tree"></i></div>
    </div>

    @if (loading()) {
      <div class="text-center py-5">
        <div class="spinner-border text-primary-custom"></div>
      </div>
    } @else if (data()) {
      <!-- Stat cards -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="stat-card primary">
            <div class="stat-icon primary-icon"><i class="bi bi-people-fill"></i></div>
            <div class="stat-value">{{ data()!.nombreMembres }}</div>
            <div class="stat-label">Membres actifs</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card success">
            <div class="stat-icon success-icon"><i class="bi bi-wallet2"></i></div>
            <div class="stat-value">{{ formatMoney(data()!.cotisationsDuMois) }}</div>
            <div class="stat-label">Cotisations du mois</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card danger">
            <div class="stat-icon danger-icon"><i class="bi bi-cash-stack"></i></div>
            <div class="stat-value">{{ formatMoney(data()!.depensesDuMois) }}</div>
            <div class="stat-label">Dépenses du mois</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card accent">
            <div class="stat-icon accent-icon"><i class="bi bi-bank2"></i></div>
            <div class="stat-value">{{ formatMoney(data()!.soldeActuel) }}</div>
            <div class="stat-label">Solde actuel</div>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="row g-3">
        <div class="col-12 col-lg-8">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-graph-up-arrow me-2 text-primary-custom"></i>Évolution sur l'année</span>
            </div>
            <div class="card-body" style="height: 320px;">
              <canvas #evolutionChart></canvas>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-4">
          <div class="card">
            <div class="card-header">
              <i class="bi bi-pie-chart me-2 text-primary-custom"></i>Répartition du mois
            </div>
            <div class="card-body d-flex align-items-center justify-content-center" style="height: 320px;">
              <canvas #pieChart></canvas>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3 mt-1">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <i class="bi bi-bar-chart-line me-2 text-primary-custom"></i>Solde mensuel
            </div>
            <div class="card-body" style="height: 280px;">
              <canvas #soldeChart></canvas>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .welcome-strip {
      background: linear-gradient(135deg, #1a6b3c 0%, #2a9455 100%);
      border-radius: .75rem;
      color: #fff;
      padding: 1.25rem 1.5rem;
      display: flex; align-items: center; justify-content: space-between;
      box-shadow: var(--shadow-md);
      h4 { font-weight: 700; }
    }
    .welcome-icon {
      font-size: 2.5rem; opacity: .25;
    }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit {
  private dashboardService = inject(DashboardService);
  authService = inject(AuthService);

  @ViewChild('evolutionChart') evolutionChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('soldeChart') soldeChartRef!: ElementRef<HTMLCanvasElement>;

  data = signal<Dashboard | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (res) => {
        this.data.set(res.data);
        this.loading.set(false);
        setTimeout(() => this.renderCharts(), 0);
      },
      error: () => this.loading.set(false)
    });
  }

  ngAfterViewInit(): void {}

  formatMoney(value: number): string {
    if (value == null) return '0 FCFA';
    return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
  }

  private renderCharts(): void {
    const d = this.data();
    if (!d) return;

    const labels = d.evolutionCotisations.map(m => m.moisLabel);

    // Line chart - evolution
    new Chart(this.evolutionChartRef.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Cotisations',
            data: d.evolutionCotisations.map(m => m.montant),
            borderColor: '#1a6b3c',
            backgroundColor: 'rgba(26,107,60,.1)',
            fill: true,
            tension: .35
          },
          {
            label: 'Dépenses',
            data: d.evolutionDepenses.map(m => m.montant),
            borderColor: '#c0392b',
            backgroundColor: 'rgba(192,57,43,.08)',
            fill: true,
            tension: .35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { ticks: { callback: (v) => Number(v).toLocaleString('fr-FR') } } }
      }
    });

    // Pie chart - current month split
    new Chart(this.pieChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Cotisations', 'Dépenses'],
        datasets: [{
          data: [d.cotisationsDuMois, d.depensesDuMois],
          backgroundColor: ['#1a6b3c', '#c0392b']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } }
      }
    });

    // Bar chart - solde evolution
    new Chart(this.soldeChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Solde',
          data: d.evolutionSolde.map(m => m.montant),
          backgroundColor: d.evolutionSolde.map(m => m.montant >= 0 ? '#2a9455' : '#c0392b'),
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { ticks: { callback: (v) => Number(v).toLocaleString('fr-FR') } } }
      }
    });
  }
}
