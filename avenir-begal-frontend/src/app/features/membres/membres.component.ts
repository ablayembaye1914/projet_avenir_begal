import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MembreService } from '../../core/services/membre.service';
import { ToastService } from '../../core/services/toast.service';
import { Utilisateur } from '../../core/models/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-membres',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
      <div class="input-group" style="max-width: 320px;">
        <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
        <input type="text" class="form-control" placeholder="Rechercher un membre..."
               [value]="search()" (input)="search.set($any($event.target).value)">
      </div>
      <button class="btn btn-primary" (click)="openCreate()">
        <i class="bi bi-person-plus me-1"></i> Ajouter un membre
      </button>
    </div>

    <div class="card">
      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-primary-custom"></div></div>
      } @else if (filteredMembres().length === 0) {
        <div class="empty-state">
          <div class="empty-icon"><i class="bi bi-people"></i></div>
          <div class="empty-title">Aucun membre trouvé</div>
          <div class="empty-sub">Ajoutez un membre pour commencer.</div>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table-custom">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Téléphone</th>
                <th>Village</th>
                <th>Rôle</th>
                <th>Inscrit le</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (m of filteredMembres(); track m.id) {
                <tr>
                  <td class="fw-600">{{ m.nom }}</td>
                  <td>{{ m.prenom }}</td>
                  <td>{{ m.telephone }}</td>
                  <td>{{ m.village || '—' }}</td>
                  <td><span [class]="m.role === 'ROLE_ADMIN' ? 'badge-admin' : 'badge-membre'">
                    {{ m.role === 'ROLE_ADMIN' ? 'Admin' : 'Membre' }}</span></td>
                  <td>{{ m.dateCreation | date:'dd/MM/yyyy' }}</td>
                  <td>
                    @if (m.actif) {
                      <span class="badge-paye">Actif</span>
                    } @else {
                      <span class="badge-echoue">Inactif</span>
                    }
                  </td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-light me-1" (click)="openEdit(m)" title="Modifier">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-light text-danger" (click)="askDelete(m)" title="Désactiver">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Create/Edit modal -->
    @if (modalOpen()) {
      <div class="modal-backdrop-custom" (click)="closeModal()"></div>
      <div class="modal d-block">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ editingId() ? 'Modifier le membre' : 'Nouveau membre' }}</h5>
              <button class="btn-close" (click)="closeModal()"></button>
            </div>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="modal-body">
                <div class="row g-3">
                  <div class="col-6">
                    <label class="form-label">Nom</label>
                    <input class="form-control" formControlName="nom">
                  </div>
                  <div class="col-6">
                    <label class="form-label">Prénom</label>
                    <input class="form-control" formControlName="prenom">
                  </div>
                  <div class="col-6">
                    <label class="form-label">Téléphone</label>
                    <input class="form-control" formControlName="telephone" placeholder="77XXXXXXX">
                  </div>
                  <div class="col-6">
                    <label class="form-label">Village</label>
                    <input class="form-control" formControlName="village">
                  </div>
                  @if (!editingId()) {
                    <div class="col-6">
                      <label class="form-label">Nom d'utilisateur</label>
                      <input class="form-control" formControlName="username">
                    </div>
                    <div class="col-6">
                      <label class="form-label">Mot de passe</label>
                      <input type="password" class="form-control" formControlName="password">
                    </div>
                    <div class="col-12">
                      <label class="form-label">Rôle</label>
                      <select class="form-select" formControlName="role">
                        <option value="ROLE_MEMBRE">Membre</option>
                        <option value="ROLE_ADMIN">Administrateur</option>
                      </select>
                    </div>
                  }
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-light" (click)="closeModal()">Annuler</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  {{ editingId() ? 'Enregistrer' : 'Créer' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [visible]="deleteTarget() !== null"
      title="Désactiver le membre"
      [message]="'Voulez-vous désactiver ' + (deleteTarget()?.prenom ?? '') + ' ' + (deleteTarget()?.nom ?? '') + ' ?'"
      confirmLabel="Désactiver"
      (confirm)="confirmDelete()"
      (cancel)="deleteTarget.set(null)">
    </app-confirm-dialog>
  `,
  styles: [`
    .modal-backdrop-custom { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 1050; }
    .modal { z-index: 1051; }
  `]
})
export class MembresComponent implements OnInit {
  private membreService = inject(MembreService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  membres = signal<Utilisateur[]>([]);
  loading = signal(true);
  saving = signal(false);
  search = signal('');
  modalOpen = signal(false);
  editingId = signal<number | null>(null);
  deleteTarget = signal<Utilisateur | null>(null);

  form = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    telephone: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]],
    village: [''],
    username: ['', Validators.required],
    password: ['', [Validators.minLength(6)]],
    role: ['ROLE_MEMBRE']
  });

  filteredMembres() {
    const s = this.search().toLowerCase();
    if (!s) return this.membres();
    return this.membres().filter(m =>
      m.nom.toLowerCase().includes(s) ||
      m.prenom.toLowerCase().includes(s) ||
      m.telephone.includes(s) ||
      (m.village ?? '').toLowerCase().includes(s)
    );
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.membreService.getAll().subscribe({
      next: (res) => { this.membres.set(res.data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ role: 'ROLE_MEMBRE' });
    this.form.get('username')?.setValidators(Validators.required);
    this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.form.get('username')?.updateValueAndValidity();
    this.form.get('password')?.updateValueAndValidity();
    this.modalOpen.set(true);
  }

  openEdit(m: Utilisateur): void {
    this.editingId.set(m.id);
    this.form.get('username')?.clearValidators();
    this.form.get('password')?.clearValidators();
    this.form.get('username')?.updateValueAndValidity();
    this.form.get('password')?.updateValueAndValidity();
    this.form.patchValue({
      nom: m.nom, prenom: m.prenom, telephone: m.telephone, village: m.village
    });
    this.modalOpen.set(true);
  }

  closeModal(): void { this.modalOpen.set(false); }

  submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value;

    if (this.editingId()) {
      this.membreService.update(this.editingId()!, {
        nom: val.nom!, prenom: val.prenom!, telephone: val.telephone!, village: val.village ?? ''
      }).subscribe({
        next: () => { this.toast.success('Membre modifié'); this.saving.set(false); this.closeModal(); this.load(); },
        error: (err) => { this.toast.error(err.error?.message || 'Erreur'); this.saving.set(false); }
      });
    } else {
      this.membreService.create({
        nom: val.nom!, prenom: val.prenom!, telephone: val.telephone!,
        village: val.village ?? '', username: val.username!, password: val.password!, role: val.role!
      }).subscribe({
        next: () => { this.toast.success('Membre créé avec succès'); this.saving.set(false); this.closeModal(); this.load(); },
        error: (err) => { this.toast.error(err.error?.message || 'Erreur'); this.saving.set(false); }
      });
    }
  }

  askDelete(m: Utilisateur): void { this.deleteTarget.set(m); }

  confirmDelete(): void {
    const m = this.deleteTarget();
    if (!m) return;
    this.membreService.delete(m.id).subscribe({
      next: () => { this.toast.success('Membre désactivé'); this.deleteTarget.set(null); this.load(); },
      error: (err) => { this.toast.error(err.error?.message || 'Erreur'); this.deleteTarget.set(null); }
    });
  }
}
