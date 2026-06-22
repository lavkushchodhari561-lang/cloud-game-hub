import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

const API = 'http://localhost:5000/api/admin';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.scss']
})
export class AdminComponent implements OnInit {
  activeTab: 'dashboard' | 'users' | 'games' | 'reviews' = 'dashboard';

  // Dashboard
  stats: any = null;
  statsLoading = true;
  statsError = '';

  // Users
  users: any[] = [];
  usersLoading = false;
  usersError = '';

  // Games
  games: any[] = [];
  gamesLoading = false;
  gamesError = '';
  showGameForm = false;
  editingGame: any = null;
  gameForm = {
    title: '', description: '', genre: 'Action',
    developer: '', publisher: '', releaseDate: '', price: 0, platform: ['PC']
  };
  genres = ['Action','Adventure','RPG','Sports','Racing','Puzzle','Strategy','Simulation','Horror','Fighting'];

  // Reviews
  reviews: any[] = [];
  reviewsLoading = false;
  reviewsError = '';

  ngOnInit() {
    this.loadDashboard();
  }

  token(): string {
    return sessionStorage.getItem('token') || '';
  }

  private async apiFetch(path: string, options: RequestInit = {}): Promise<any> {
    console.log('[Admin API] Fetching:', `${API}${path}`);
    console.log('[Admin API] Token:', this.token() ? 'Present' : 'MISSING');
    
    try {
      const res = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token()}`,
          ...(options.headers || {})
        }
      });
      
      console.log('[Admin API] Response status:', res.status);
      
      const data = await res.json();
      console.log('[Admin API] Response data:', data);
      
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      return data;
    } catch (error: any) {
      console.error('[Admin API] Error:', error);
      throw error;
    }
  }

  setTab(tab: typeof this.activeTab) {
    this.activeTab = tab;
    if (tab === 'dashboard') this.loadDashboard();
    if (tab === 'users')     this.loadUsers();
    if (tab === 'games')     this.loadGames();
    if (tab === 'reviews')   this.loadReviews();
  }

  // ── Dashboard ─────────────────────────────────────────
  async loadDashboard() {
    console.log('[Admin] Loading dashboard...');
    this.statsLoading = true;
    this.statsError = '';
    try {
      this.stats = await this.apiFetch('/stats');
      console.log('[Admin] Dashboard loaded:', this.stats);
    } catch (e: any) {
      console.error('[Admin] Dashboard error:', e);
      this.statsError = e.message || 'Failed to load dashboard';
    }
    this.statsLoading = false;
  }

  // ── Users ─────────────────────────────────────────────
  async loadUsers() {
    this.usersLoading = true;
    this.usersError = '';
    try {
      this.users = await this.apiFetch('/users');
    } catch (e: any) {
      this.usersError = e.message;
    }
    this.usersLoading = false;
  }

  async toggleRole(user: any) {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!confirm(`Change ${user.username} to ${newRole}?`)) return;
    try {
      const updated = await this.apiFetch(`/users/${user._id}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      });
      user.role = updated.role;
    } catch (e: any) { alert(e.message); }
  }

  async deleteUser(user: any) {
    if (!confirm(`Delete "${user.username}"? Cannot be undone.`)) return;
    try {
      await this.apiFetch(`/users/${user._id}`, { method: 'DELETE' });
      this.users = this.users.filter(u => u._id !== user._id);
    } catch (e: any) { alert(e.message); }
  }

  // ── Games ─────────────────────────────────────────────
  async loadGames() {
    this.gamesLoading = true;
    this.gamesError = '';
    try {
      this.games = await this.apiFetch('/games');
    } catch (e: any) {
      this.gamesError = e.message;
    }
    this.gamesLoading = false;
  }

  openGameForm(game?: any) {
    this.showGameForm = true;
    if (game) {
      this.editingGame = game;
      this.gameForm = {
        title: game.title, description: game.description, genre: game.genre,
        developer: game.developer, publisher: game.publisher,
        releaseDate: game.releaseDate?.split('T')[0] || '',
        price: game.price, platform: game.platform || ['PC']
      };
    } else {
      this.editingGame = null;
      this.gameForm = { title: '', description: '', genre: 'Action', developer: '', publisher: '', releaseDate: '', price: 0, platform: ['PC'] };
    }
  }

  async saveGame() {
    try {
      if (this.editingGame) {
        const g = await this.apiFetch(`/games/${this.editingGame._id}`, {
          method: 'PUT', body: JSON.stringify(this.gameForm)
        });
        const idx = this.games.findIndex(x => x._id === g._id);
        if (idx > -1) this.games[idx] = g;
      } else {
        const g = await this.apiFetch('/games', {
          method: 'POST', body: JSON.stringify(this.gameForm)
        });
        this.games.unshift(g);
      }
      this.showGameForm = false;
    } catch (e: any) { alert(e.message); }
  }

  async deleteGame(game: any) {
    if (!confirm(`Delete "${game.title}"?`)) return;
    try {
      await this.apiFetch(`/games/${game._id}`, { method: 'DELETE' });
      this.games = this.games.filter(g => g._id !== game._id);
    } catch (e: any) { alert(e.message); }
  }

  // ── Reviews ───────────────────────────────────────────
  async loadReviews() {
    this.reviewsLoading = true;
    this.reviewsError = '';
    try {
      this.reviews = await this.apiFetch('/reviews');
    } catch (e: any) {
      this.reviewsError = e.message;
    }
    this.reviewsLoading = false;
  }

  async deleteReview(review: any) {
    if (!confirm('Delete this review?')) return;
    try {
      await this.apiFetch(`/reviews/${review._id}`, { method: 'DELETE' });
      this.reviews = this.reviews.filter(r => r._id !== review._id);
    } catch (e: any) { alert(e.message); }
  }

  formatDate(d: string): string {
    return d ? new Date(d).toLocaleDateString() : '—';
  }

  async testConnection() {
    console.log('[Admin] Testing API connection...');
    console.log('[Admin] Token present:', !!this.token());
    try {
      const response = await fetch('http://localhost:5000/api/health');
      const data = await response.json();
      console.log('[Admin] Health check:', data);
      alert(`✅ Backend is running: ${data.message}`);
    } catch (e: any) {
      console.error('[Admin] Health check failed:', e);
      alert(`❌ Backend not reachable: ${e.message}`);
    }
  }
}
