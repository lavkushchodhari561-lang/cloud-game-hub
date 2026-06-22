import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  isAdmin = false;
  isLoggedIn = false;

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkSession();
    // Re-check on every route change (after login/logout)
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe(() => this.checkSession());
  }

  checkSession() {
    this.isAdmin = sessionStorage.getItem('role') === 'admin';
    this.isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
  }
}
