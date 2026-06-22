import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/home/home').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'signup',
    loadComponent: () => import('./components/signup/signup').then(m => m.SignupComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile').then(m => m.ProfileComponent)
  },
  {
    path: 'oxgame',
    loadComponent: () => import('./components/oxgame/oxgame').then(m => m.OxgameComponent)
  },
  {
    path: 'snake',
    loadComponent: () => import('./components/snake/snake').then(m => m.SnakeComponent)
  },
  {
    path: 'memory',
    loadComponent: () => import('./components/memory/memory').then(m => m.MemoryComponent)
  },
  {
    path: 'game2048',
    loadComponent: () => import('./components/game2048/game2048').then(m => m.Game2048Component)
  },
  {
    path: 'whack',
    loadComponent: () => import('./components/whack/whack').then(m => m.WhackComponent)
  },
  {
    path: 'flappy',
    loadComponent: () => import('./components/flappy/flappy').then(m => m.FlappyComponent)
  },
  {
    path: 'pong',
    loadComponent: () => import('./components/pong/pong').then(m => m.PongComponent)
  },
  {
    path: 'simon',
    loadComponent: () => import('./components/simon/simon').then(m => m.SimonComponent)
  },
  {
    path: 'space',
    loadComponent: () => import('./components/space/space').then(m => m.SpaceComponent)
  },
  {
    path: 'slider',
    loadComponent: () => import('./components/slider/slider').then(m => m.SliderComponent)
  },
  {
    path: 'leaderboard',
    loadComponent: () => import('./components/leaderboard/leaderboard').then(m => m.LeaderboardComponent)
  },
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/admin').then(m => m.AdminComponent),
    canActivate: [adminGuard]
  }
];
