import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CotisationService } from '../../core/services/cotisation.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Cotisation, ConfigCotisation, MOIS_LABELS } from '../../core/models/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-cotisations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="row g-3">
      <!-- Payment card -->
      <div class="col-12 col-lg-4">
        <div class="card">
          <div class="card-header"><i class="bi bi-wallet2 me-2 text-primary-custom"></i>Payer ma cotisation</div>
          <div class="card-body">
            <form [formGroup]="payForm" (ngSubmit)="initierPaiement()">
              <div class="mb-3">
                <label class="form-label">Mois</label>
                <select class="form-select" formControlName="mois">
                  @for (m of moisOptions; track m.value) {
                    <option [value]="m.value">{{ m.label }}</option>
                  }
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Année</label>
                <input type="number" class="form-control" formControlName="annee">
              </div>
              <div class="mb-3">
                <label class="form-label">Votre numéro Wave</label>
                <input type="text" class="form-control" formControlName="numeroPayeur" placeholder="77XXXXXXX">
              </div>

              <div class="wave-card mb-3">
                <div class="wave-logo">Wave</div>
                <div class="wave-label">Montant à payer</div>
                <div class="wave-amount">{{ formatMoney(montantCotisation()) }}</div>
                <div class="wave-label">Numéro bénéficiaire</div>
                <div class="wave-number">{{ waveNumber }}</div>
              </div>

              <button type="submit" class="btn btn-accent w-100 py-2 fw-600" [disabled]="payForm.invalid || initiating()">
                @if (initiating()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                <i class="bi bi-phone me-1"></i> Cotiser via Wave
              </button>
              <p class="text-muted small mt-2 mb-0">
                <i class="bi bi-info-circle me-1"></i>
                Vous recevrez une demande de confirmation sur l'application Wave.
              </p>
            </form>
          </div>
        </div>
      </div>

      <!-- History -->
      <div class="col-12 col-lg-8">
        <div class="card">
          <div class="card-header"><i class="bi bi-clock-history me-2 text-primary-custom"></i>
            {{ authService.isAdmin() ? 'Toutes les cotisations' : 'Mon historique de cotisations' }}
          </div>
          @if (loading()) {
            <div class="text-center py-5"><div class="spinner-border text-primary-custom"></div></div>
          } @else if (cotisations().length === 0) {
            <div class="empty-state">
              <div class="empty-icon"><i class="bi bi-receipt"></i></div>
              <div class="empty-title">Aucune cotisation enregistrée</div>
              <div class="empty-sub">Vos paiements apparaîtront ici.</div>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table-custom">
                <thead>
                  <tr>
                    @if (authService.isAdmin()) { <th>Membre</th> }
                    <th>Mois</th>
                    <th>Montant</th>
                    <th>Date paiement</th>
                    <th>Transaction</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  @for (c of cotisations(); track c.id) {
                    <tr>
                      @if (authService.isAdmin()) { <td class="fw-600">{{ c.prenomMembre }} {{ c.nomMembre }}</td> }
                      <td>{{ moisLabels[c.mois] }} {{ c.annee }}</td>
                      <td>{{ formatMoney(c.montant) }}</td>
                      <td>{{ c.datePaiement ? (c.datePaiement | date:'dd/MM/yyyy HH:mm') : '—' }}</td>
                      <td><code class="small">{{ c.transactionWave }}</code></td>
                      <td>
                        @switch (c.statut) {
                          @case ('PAYE') { <span class="badge-paye">Payé</span> }
                          @case ('EN_ATTENTE') { <span class="badge-attente">En attente</span> }
                          @case ('ECHOUE') { <span class="badge-echoue">Échoué</span> }
                          @default { <span class="badge-echoue">Annulé</span> }
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class CotisationsComponent implements OnInit {
  private cotisationService = inject(CotisationService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  authService = inject(AuthService);

  cotisations = signal<Cotisation[]>([]);
  loading = signal(true);
  initiating = signal(false);
  config = signal<ConfigCotisation | null>(null);

  waveNumber = environment.waveNumber;
  moisLabels = MOIS_LABELS;
  moisOptions = MOIS_LABELS.slice(1).map((label, i) => ({ value: i + 1, label }));

  payForm = this.fb.group({
    mois: [new Date().getMonth() + 1, Validators.required],
    annee: [new Date().getFullYear(), Validators.required],
    numeroPayeur: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]]
  });

  montantCotisation(): number {
    return this.config()?.montantMensuel ?? 50000;
  }

  ngOnInit(): void {
    this.cotisationService.getConfig().subscribe(res => this.config.set(res.data));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const userId = this.authService.currentUser()?.id;

    const obs = this.authService.isAdmin()
      ? this.cotisationService.getAll()
      : this.cotisationService.getByMembre(userId!);

    obs.subscribe({
      next: (res) => { this.cotisations.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  initierPaiement(): void {
    if (this.payForm.invalid) return;
    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    this.initiating.set(true);
    const { mois, annee, numeroPayeur } = this.payForm.value;

    this.cotisationService.initierPaiement(userId, mois!, annee!, numeroPayeur!).subscribe({
      next: () => {
        this.toast.success('Paiement initié ! Confirmez sur votre application Wave.');
        this.initiating.set(false);
        this.load();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Erreur lors de l\'initiation du paiement');
        this.initiating.set(false);
      }
    });
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
  }
}
