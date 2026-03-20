import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

// ─── hardcoded credentials ───
const USERNAME = 'admin';
const PASSWORD = 'admin123';
// ────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AuthService {
  isLoggedIn = signal(false);

  constructor(private router: Router) {
    this.isLoggedIn.set(sessionStorage.getItem('hf_auth') === '1');
  }

  login(username: string, password: string): boolean {
    if (username === USERNAME && password === PASSWORD) {
      sessionStorage.setItem('hf_auth', '1');
      this.isLoggedIn.set(true);
      return true;
    }
    return false;
  }

  logout() {
    sessionStorage.removeItem('hf_auth');
    this.isLoggedIn.set(false);
    this.router.navigate(['/login']);
  }
}