import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  styles: [`
    :host { display: block; }

    .shell {
      min-height: 100vh;
      background: var(--bg);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }

    /* Ambient orbs */
    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      pointer-events: none;
    }
    .orb-1 {
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(99,102,241,0.25), transparent 65%);
      top: -150px; left: -100px;
      animation: float 22s ease-in-out infinite;
    }
    .orb-2 {
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(139,92,246,0.2), transparent 65%);
      bottom: -120px; right: -80px;
      animation: float 28s ease-in-out infinite reverse;
    }
    .orb-3 {
      width: 300px; height: 300px;
      background: radial-gradient(circle, rgba(52,211,153,0.1), transparent 65%);
      top: 40%; left: 60%;
      animation: float 25s ease-in-out infinite;
      animation-delay: -10s;
    }

    /* Subtle grid pattern */
    .grid-pattern {
      position: absolute; inset: 0;
      background-image:
        linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px);
      background-size: 60px 60px;
      mask-image: radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%);
      pointer-events: none;
    }

    .card {
      width: 100%; max-width: 420px; margin: 24px;
      background: var(--glass-2);
      backdrop-filter: blur(30px) saturate(1.8);
      -webkit-backdrop-filter: blur(30px) saturate(1.8);
      border: 1px solid var(--border-2);
      border-radius: var(--r-2xl);
      padding: 48px 44px;
      position: relative; z-index: 1;
      animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
      box-shadow: var(--shadow-lg), 0 0 60px rgba(99,102,241,0.06);
    }

    /* Gradient border shimmer */
    .card::before {
      content: '';
      position: absolute; inset: -1px;
      border-radius: var(--r-2xl);
      padding: 1px;
      background: linear-gradient(135deg, rgba(99,102,241,0.3), transparent 40%, transparent 60%, rgba(139,92,246,0.2));
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      -webkit-mask-composite: xor;
      pointer-events: none;
    }

    .brand {
      display: flex; align-items: center; gap: 12px;
      margin-bottom: 40px;
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
    }
    .brand-icon {
      width: 42px; height: 42px;
      background: var(--gradient-primary);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 15px rgba(99,102,241,0.3);
      animation: pulse-glow 3s ease-in-out infinite;
    }
    .brand-icon svg { width: 20px; height: 20px; stroke: white; }
    .brand-name {
      font-family: var(--ff-head);
      font-size: 22px; font-weight: 600;
      background: linear-gradient(135deg, var(--text), var(--accent-2));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    h1 {
      font-family: var(--ff-head);
      font-size: 30px; font-weight: 600;
      letter-spacing: -0.02em;
      margin-bottom: 8px;
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both;
    }
    .hint {
      font-size: 14px; color: var(--text-2);
      margin-bottom: 32px;
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
    }

    .field {
      margin-bottom: 18px;
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .field:nth-child(1) { animation-delay: 0.25s; }
    .field:nth-child(2) { animation-delay: 0.3s; }

    label {
      display: block;
      font-size: 12px; font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--text-2);
      margin-bottom: 8px;
    }

    input {
      width: 100%;
      background: rgba(10, 13, 22, 0.7);
      border: 1px solid var(--border-2);
      border-radius: var(--r);
      padding: 13px 16px;
      color: var(--text); font-family: var(--ff-sans); font-size: 14px;
      outline: none;
      transition: all 0.3s ease;
    }
    input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft), 0 0 20px rgba(99,102,241,0.1);
    }
    input::placeholder { color: var(--text-3); }

    .err {
      background: var(--red-soft);
      border: 1px solid rgba(248,113,113,0.15);
      border-radius: var(--r);
      padding: 12px 16px;
      color: var(--red); font-size: 13px;
      margin-bottom: 16px;
      display: flex; align-items: center; gap: 8px;
      animation: scaleIn 0.3s ease both;
    }
    .err svg { width: 16px; height: 16px; flex-shrink: 0; }

    .submit-btn {
      width: 100%; margin-top: 8px; padding: 14px;
      background: var(--gradient-primary);
      color: white; border: none;
      border-radius: var(--r);
      font-family: var(--ff-sans);
      font-size: 15px; font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex; align-items: center; justify-content: center; gap: 8px;
      box-shadow: 0 4px 20px rgba(99,102,241,0.3);
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.35s both;
    }
    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(99,102,241,0.4);
    }
    .submit-btn:active:not(:disabled) { transform: translateY(0); }
    .submit-btn:disabled { opacity: 0.55; cursor: not-allowed; }

    .creds {
      margin-top: 24px; padding: 14px;
      background: rgba(10, 13, 22, 0.5);
      border: 1px solid var(--border);
      border-radius: var(--r);
      font-size: 12px; color: var(--text-2); text-align: center;
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both;
    }
    .creds strong { color: var(--accent-2); font-weight: 600; }
  `],
  template: `
    <div class="shell">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
      <div class="grid-pattern"></div>

      <div class="card">
        <div class="brand">
          <div class="brand-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"/>
            </svg>
          </div>
          <span class="brand-name">HabitFlow</span>
        </div>

        <h1>Welcome back</h1>
        <p class="hint">Sign in to continue tracking your habits.</p>

        <div class="err" *ngIf="error()">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"/>
          </svg>
          Incorrect username or password.
        </div>

        <div class="field">
          <label>Username</label>
          <input type="text" [(ngModel)]="username" placeholder="Enter username" />
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" [(ngModel)]="password" placeholder="••••••••" (keydown.enter)="submit()" />
        </div>

        <button class="submit-btn" (click)="submit()" [disabled]="loading()">
          <span class="spinner" *ngIf="loading()"></span>
          {{ loading() ? 'Signing in…' : 'Sign In' }}
        </button>

        <div class="creds">Demo credentials — <strong>admin</strong> / <strong>admin123</strong></div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  username = ''; password = '';
  loading = signal(false);
  error = signal(false);

  submit() {
    this.loading.set(true); this.error.set(false);
    setTimeout(() => {
      const ok = this.auth.login(this.username, this.password);
      if (ok) this.router.navigate(['/dashboard']);
      else { this.error.set(true); this.loading.set(false); }
    }, 500);
  }
}
