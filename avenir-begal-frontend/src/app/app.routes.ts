import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'membres',
        loadComponent: () => import('./features/membres/membres.component').then(m => m.MembresComponent)
      },
      {
        path: 'cotisations',
        loadComponent: () => import('./features/cotisations/cotisations.component').then(m => m.CotisationsComponent)
      },
      {
        path: 'suivi-cotisations',
        loadComponent: () => import('./features/cotisations/suivi/suivi-cotisations.component').then(m => m.SuiviCotisationsComponent),
        canActivate: [adminGuard]
      },
      {
        path: 'depenses',
        loadComponent: () => import('./features/depenses/depenses.component').then(m => m.DepensesComponent)
      },
      {
        path: 'tresorerie',
        loadComponent: () => import('./features/tresorerie/tresorerie.component').then(m => m.TresorerieComponent)
      },
      {
        path: 'parametres',
        loadComponent: () => import('./features/parametres/parametres.component').then(m => m.ParametresComponent),
        canActivate: [adminGuard]
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
