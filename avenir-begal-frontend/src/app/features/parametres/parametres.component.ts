import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CotisationService } from '../../core/services/cotisation.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfigCotisation } from '../../core/models/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-parametres',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="row g-3">
      <div class="col-12 col-lg-6">
        <div class="card">
          <div class="card-header"><i class="bi bi-cash-coin me-2 text-primary-custom"></i>Montant de la cotisation mensuelle</div>
          <div class="card-body">
            @if (loading()) {
              <div class="text-center py-3"><div class="spinner-border text-primary-custom"></div></div>
            } @else {
              <p class="text-muted small">
                Montant actuel : <strong>{{ formatMoney(config()?.montantMensuel ?? 0) }}</strong>
                @if (config()?.dateModification) {
                  <span class="ms-2 text-muted">
                    (modifié le {{ config()!.dateModification | date:'dd/MM/yyyy à HH:mm' }})
                  </span>
                }
              </p>
              <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="mb-3">
                  <label class="form-label">Nouveau montant (FCFA)</label>
                  <input type="number" class="form-control" formControlName="montantMensuel" placeholder="Ex : 50000">
                </div>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  <i class="bi bi-check-circle me-1"></i> Enregistrer
                </button>
              </form>
            }
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="card">
          <div class="card-header"><i class="bi bi-phone me-2 text-primary-custom"></i>Configuration Wave</div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label">Numéro bénéficiaire Wave</label>
              <input class="form-control" [value]="waveNumber" disabled>
              <small class="text-muted">Ce numéro est configuré côté backend (application.properties).</small>
            </div>
            <div class="alert-strip warning">
              <i class="bi bi-exclamation-triangle me-2"></i>
              Pour modifier ce numéro, mettez à jour <code>wave.beneficiary.number</code> dans la configuration backend.
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ParametresComponent implements OnInit {
  private cotisationService = inject(CotisationService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  config = signal<ConfigCotisation | null>(null);
  loading = signal(true);
  saving = signal(false);
  waveNumber = environment.waveNumber;

  form = this.fb.group({
    montantMensuel: [null as number | null, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.cotisationService.getConfig().subscribe({
      next: (res) => {
        this.config.set(res.data);
        this.form.patchValue({ montantMensuel: res.data.montantMensuel });
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.cotisationService.setConfig(this.form.value.montantMensuel!).subscribe({
      next: (res) => {
        this.config.set(res.data);
        this.toast.success('Montant de cotisation mis à jour');
        this.saving.set(false);
      },
      error: (err) => { this.toast.error(err.error?.message || 'Erreur'); this.saving.set(false); }
    });
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
  }
}
