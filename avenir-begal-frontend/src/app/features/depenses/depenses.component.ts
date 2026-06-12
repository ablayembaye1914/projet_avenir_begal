import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DepenseService } from '../../core/services/depense.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Depense, CATEGORIES_DEPENSE } from '../../core/models/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-depenses',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
      <div class="d-flex gap-2 flex-wrap">
        <select class="form-select" style="width: auto;" [value]="filterCategorie()" (change)="filterCategorie.set($any($event.target).value)">
          <option value="">Toutes les catégories</option>
          @for (c of categories; track c.value) {
            <option [value]="c.value">{{ c.label }}</option>
          }
        </select>
      </div>
      @if (authService.isAdmin()) {
        <button class="btn btn-primary" (click)="openCreate()">
          <i class="bi bi-plus-circle me-1"></i> Ajouter une dépense
        </button>
      }
    </div>

    <!-- Total card -->
    <div class="stat-card danger mb-3" style="max-width: 320px;">
      <div class="stat-icon danger-icon"><i class="bi bi-cash-stack"></i></div>
      <div class="stat-value">{{ formatMoney(totalFiltre()) }}</div>
      <div class="stat-label">Total {{ filterCategorie() ? 'pour cette catégorie' : 'des dépenses' }}</div>
    </div>

    <div class="card">
      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-primary-custom"></div></div>
      } @else if (filteredDepenses().length === 0) {
        <div class="empty-state">
          <div class="empty-icon"><i class="bi bi-cash-stack"></i></div>
          <div class="empty-title">Aucune dépense enregistrée</div>
          <div class="empty-sub">Les dépenses de l'association apparaîtront ici.</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table-custom">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Catégorie</th>
                <th>Montant</th>
                <th>Ajouté par</th>
                @if (authService.isAdmin()) { <th></th> }
              </tr>
            </thead>
            <tbody>
              @for (d of filteredDepenses(); track d.id) {
                <tr>
                  <td>{{ d.dateDepense | date:'dd/MM/yyyy' }}</td>
                  <td class="fw-600">{{ d.description }}</td>
                  <td><span class="badge-membre">{{ categorieLabel(d.categorie) }}</span></td>
                  <td>{{ formatMoney(d.montant) }}</td>
                  <td class="text-muted small">{{ d.createurNom || '—' }}</td>
                  @if (authService.isAdmin()) {
                    <td class="text-end">
                      <button class="btn btn-sm btn-light me-1" (click)="openEdit(d)"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-sm btn-light text-danger" (click)="askDelete(d)"><i class="bi bi-trash"></i></button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (modalOpen()) {
      <div class="modal-backdrop-custom" (click)="closeModal()"></div>
      <div class="modal d-block">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ editingId() ? 'Modifier la dépense' : 'Nouvelle dépense' }}</h5>
              <button class="btn-close" (click)="closeModal()"></button>
            </div>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="modal-body">
                <div class="row g-3">
                  <div class="col-12">
                    <label class="form-label">Description</label>
                    <input class="form-control" formControlName="description" placeholder="Ex : Achat câble électrique">
                  </div>
                  <div class="col-6">
                    <label class="form-label">Montant (FCFA)</label>
                    <input type="number" class="form-control" formControlName="montant">
                  </div>
                  <div class="col-6">
                    <label class="form-label">Date</label>
                    <input type="date" class="form-control" formControlName="dateDepense">
                  </div>
                  <div class="col-12">
                    <label class="form-label">Catégorie</label>
                    <select class="form-select" formControlName="categorie">
                      @for (c of categories; track c.value) {
                        <option [value]="c.value">{{ c.label }}</option>
                      }
                    </select>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-light" (click)="closeModal()">Annuler</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  {{ editingId() ? 'Enregistrer' : 'Ajouter' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [visible]="deleteTarget() !== null"
      title="Supprimer la dépense"
      [message]="'Voulez-vous supprimer la dépense \\'' + (deleteTarget()?.description ?? '') + '\\' ?'"
      confirmLabel="Supprimer"
      (confirm)="confirmDelete()"
      (cancel)="deleteTarget.set(null)">
    </app-confirm-dialog>
  `,
  styles: [`
    .modal-backdrop-custom { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 1050; }
    .modal { z-index: 1051; }
  `]
})
export class DepensesComponent implements OnInit {
  private depenseService = inject(DepenseService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  authService = inject(AuthService);

  depenses = signal<Depense[]>([]);
  loading = signal(true);
  saving = signal(false);
  filterCategorie = signal('');
  modalOpen = signal(false);
  editingId = signal<number | null>(null);
  deleteTarget = signal<Depense | null>(null);

  categories = CATEGORIES_DEPENSE;

  form = this.fb.group({
    description: ['', Validators.required],
    montant: [null as number | null, [Validators.required, Validators.min(1)]],
    dateDepense: ['', Validators.required],
    categorie: ['AUTRES', Validators.required]
  });

  filteredDepenses() {
    if (!this.filterCategorie()) return this.depenses();
    return this.depenses().filter(d => d.categorie === this.filterCategorie());
  }

  totalFiltre(): number {
    return this.filteredDepenses().reduce((sum, d) => sum + d.montant, 0);
  }

  categorieLabel(value: string): string {
    return CATEGORIES_DEPENSE.find(c => c.value === value)?.label || value;
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.depenseService.getAll().subscribe({
      next: (res) => { this.depenses.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ categorie: 'AUTRES', dateDepense: new Date().toISOString().substring(0, 10) });
    this.modalOpen.set(true);
  }

  openEdit(d: Depense): void {
    this.editingId.set(d.id);
    this.form.patchValue({
      description: d.description,
      montant: d.montant,
      dateDepense: d.dateDepense,
      categorie: d.categorie
    });
    this.modalOpen.set(true);
  }

  closeModal(): void { this.modalOpen.set(false); }

  submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value;
    const payload = {
      description: val.description!,
      montant: val.montant!,
      dateDepense: val.dateDepense!,
      categorie: val.categorie!
    };

    const obs = this.editingId()
      ? this.depenseService.update(this.editingId()!, payload)
      : this.depenseService.create(payload);

    obs.subscribe({
      next: () => {
        this.toast.success(this.editingId() ? 'Dépense modifiée' : 'Dépense ajoutée');
        this.saving.set(false); this.closeModal(); this.load();
      },
      error: (err) => { this.toast.error(err.error?.message || 'Erreur'); this.saving.set(false); }
    });
  }

  askDelete(d: Depense): void { this.deleteTarget.set(d); }

  confirmDelete(): void {
    const d = this.deleteTarget();
    if (!d) return;
    this.depenseService.delete(d.id).subscribe({
      next: () => { this.toast.success('Dépense supprimée'); this.deleteTarget.set(null); this.load(); },
      error: (err) => { this.toast.error(err.error?.message || 'Erreur'); this.deleteTarget.set(null); }
    });
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
  }
}
