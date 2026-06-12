import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CotisationService } from '../../../core/services/cotisation.service';
import { SuiviCotisation, MOIS_LABELS } from '../../../core/models/models';

@Component({
  selector: 'app-suivi-cotisations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-6 col-md-3">
            <label class="form-label">Mois</label>
            <select class="form-select" [(ngModel)]="mois" (ngModelChange)="load()">
              @for (m of moisOptions; track m.value) {
                <option [value]="m.value">{{ m.label }}</option>
              }
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label">Année</label>
            <input type="number" class="form-control" [(ngModel)]="annee" (ngModelChange)="load()">
          </div>
          <div class="col-12 col-md-6">
            <div class="alert-strip success">
              <i class="bi bi-cash-coin me-2"></i>
              Total collecté pour {{ moisLabels[mois] }} {{ annee }} :
              <strong>{{ formatMoney(data()?.totalCollecte ?? 0) }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary-custom"></div></div>
    } @else if (data()) {
      <div class="row g-3">
        <!-- Paid -->
        <div class="col-12 col-lg-6">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-check-circle-fill text-success me-2"></i>Membres ayant payé</span>
              <span class="badge-paye">{{ data()!.nombrePaye }}</span>
            </div>
            @if (data()!.membresAyantPaye.length === 0) {
              <div class="empty-state py-4">
                <div class="empty-icon"><i class="bi bi-emoji-frown"></i></div>
                <div class="empty-sub">Aucun paiement reçu ce mois.</div>
              </div>
            } @else {
              <div class="table-responsive">
                <table class="table-custom">
                  <thead><tr><th>Nom</th><th>Téléphone</th><th>Village</th></tr></thead>
                  <tbody>
                    @for (m of data()!.membresAyantPaye; track m.id) {
                      <tr>
                        <td class="fw-600">{{ m.prenom }} {{ m.nom }}</td>
                        <td>{{ m.telephone }}</td>
                        <td>{{ m.village || '—' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>

        <!-- Not paid -->
        <div class="col-12 col-lg-6">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-x-circle-fill text-danger me-2"></i>Membres n'ayant pas payé</span>
              <span class="badge-echoue">{{ data()!.nombreNonPaye }}</span>
            </div>
            @if (data()!.membresNAyantPasPaye.length === 0) {
              <div class="empty-state py-4">
                <div class="empty-icon"><i class="bi bi-emoji-smile"></i></div>
                <div class="empty-sub">Tous les membres ont payé ! 🎉</div>
              </div>
            } @else {
              <div class="table-responsive">
                <table class="table-custom">
                  <thead><tr><th>Nom</th><th>Téléphone</th><th>Village</th></tr></thead>
                  <tbody>
                    @for (m of data()!.membresNAyantPasPaye; track m.id) {
                      <tr>
                        <td class="fw-600">{{ m.prenom }} {{ m.nom }}</td>
                        <td>{{ m.telephone }}</td>
                        <td>{{ m.village || '—' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class SuiviCotisationsComponent implements OnInit {
  private cotisationService = inject(CotisationService);

  data = signal<SuiviCotisation | null>(null);
  loading = signal(true);

  moisLabels = MOIS_LABELS;
  moisOptions = MOIS_LABELS.slice(1).map((label, i) => ({ value: i + 1, label }));

  mois = new Date().getMonth() + 1;
  annee = new Date().getFullYear();

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.cotisationService.getSuivi(this.mois, this.annee).subscribe({
      next: (res) => { this.data.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
  }
}
