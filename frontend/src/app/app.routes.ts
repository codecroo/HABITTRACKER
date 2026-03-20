import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent) },
  {
    path: '',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'habits',    loadComponent: () => import('./pages/habits/habits.component').then(m => m.HabitsComponent) },
      { path: 'history',   loadComponent: () => import('./pages/history/history.component').then(m => m.HistoryComponent) },
      { path: 'activity',  loadComponent: () => import('./pages/activity/activity.component').then(m => m.ActivityComponent) },
    ]
  },
  { path: '**', redirectTo: '' }
];
