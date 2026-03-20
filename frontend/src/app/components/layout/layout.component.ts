import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styles: [`
    :host { display: block; }

    .shell {
      display: flex;
      min-height: 100vh;
      position: relative;
    }

    /* Ambient orbs behind everything */
    .ambient-bg {
      position: fixed; inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
    }
    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.3;
    }
    .orb-1 {
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(99,102,241,0.2), transparent 70%);
      top: -100px; left: 180px;
      animation: float 24s ease-in-out infinite;
    }
    .orb-2 {
      width: 300px; height: 300px;
      background: radial-gradient(circle, rgba(139,92,246,0.15), transparent 70%);
      bottom: -80px; right: 10%;
      animation: float 30s ease-in-out infinite reverse;
    }

    /* ── Sidebar ── */
    .sidebar {
      width: 240px; flex-shrink: 0;
      position: fixed; top: 0; left: 0; bottom: 0;
      z-index: 10;
      background: var(--glass);
      backdrop-filter: blur(30px) saturate(1.8);
      -webkit-backdrop-filter: blur(30px) saturate(1.8);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      padding: 28px 0;
      animation: slideInLeft 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    /* Logo */
    .logo {
      display: flex; align-items: center; gap: 12px;
      padding: 0 24px 32px;
    }
    .logo-mark {
      width: 38px; height: 38px;
      background: var(--gradient-primary);
      border-radius: 11px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 12px rgba(99,102,241,0.3);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    .logo:hover .logo-mark {
      transform: scale(1.05) rotate(-3deg);
      box-shadow: 0 6px 20px rgba(99,102,241,0.4);
    }
    .logo-mark svg { width: 18px; height: 18px; stroke: white; }
    .logo-name {
      font-family: var(--ff-head);
      font-size: 18px; font-weight: 600;
      background: linear-gradient(135deg, var(--text), var(--accent-3));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    /* Navigation */
    nav { flex: 1; padding: 0 12px; }
    .nav-lbl {
      font-size: 10px; font-weight: 600; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--text-3);
      padding: 0 12px; margin-bottom: 8px;
    }
    .nav-item {
      display: flex; align-items: center; gap: 11px;
      padding: 11px 14px; border-radius: var(--r);
      color: var(--text-2); font-size: 13.5px; font-weight: 500;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      margin-bottom: 2px;
      cursor: pointer; border: none; background: none;
      width: 100%; text-align: left; font-family: var(--ff-sans);
      position: relative;
      overflow: hidden;
    }
    .nav-item svg {
      width: 18px; height: 18px; flex-shrink: 0;
      transition: all 0.2s ease;
    }
    .nav-item:hover {
      background: rgba(99,102,241,0.06);
      color: var(--text);
    }
    .nav-item:hover svg { stroke: var(--accent-2); }

    /* Active state with gradient indicator */
    .nav-item.active {
      background: rgba(99,102,241,0.1);
      color: var(--accent-2);
    }
    .nav-item.active::before {
      content: '';
      position: absolute;
      left: 0; top: 50%;
      transform: translateY(-50%);
      width: 3px; height: 20px;
      background: var(--gradient-primary);
      border-radius: 0 4px 4px 0;
      box-shadow: 0 0 8px rgba(99,102,241,0.4);
    }

    /* Footer */
    .sidebar-footer {
      padding: 0 12px;
      margin-top: 8px;
    }
    .divider {
      height: 1px;
      background: var(--border);
      margin: 0 12px 12px;
    }
    .footer-btn {
      display: flex; align-items: center; gap: 11px;
      padding: 11px 14px; border-radius: var(--r);
      color: var(--text-3); font-size: 13px; font-weight: 500;
      transition: all 0.2s ease;
      cursor: pointer; border: none; background: none;
      width: 100%; text-align: left; font-family: var(--ff-sans);
    }
    .footer-btn svg { width: 18px; height: 18px; }
    .footer-btn:hover {
      background: var(--red-soft);
      color: var(--red);
    }

    .version {
      padding: 12px 24px 0;
      font-size: 11px; color: var(--text-3);
    }

    /* ── Main Content ── */
    .main {
      margin-left: 240px;
      flex: 1;
      min-height: 100vh;
      position: relative;
      z-index: 1;
    }
  `],
  template: `
    <div class="shell">
      <div class="ambient-bg">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
      </div>

      <aside class="sidebar">
        <div class="logo">
          <div class="logo-mark">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"/>
            </svg>
          </div>
          <span class="logo-name">HabitFlow</span>
        </div>

        <nav>
          <p class="nav-lbl">Menu</p>
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"/>
            </svg>
            Dashboard
          </a>
          <a routerLink="/habits" routerLinkActive="active" class="nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
            </svg>
            My Habits
          </a>
          <a routerLink="/history" routerLinkActive="active" class="nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
            </svg>
            History
          </a>
          <a routerLink="/activity" routerLinkActive="active" class="nav-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"/>
            </svg>
            Activity
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="divider"></div>
          <button class="footer-btn" (click)="auth.logout()">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75"/>
            </svg>
            Sign Out
          </button>
        </div>

        <div class="version">v1.0.0</div>
      </aside>

      <main class="main"><router-outlet /></main>
    </div>
  `
})
export class LayoutComponent {
  auth = inject(AuthService);
}