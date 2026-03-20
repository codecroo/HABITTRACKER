import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HabitService } from '../../services/habit.service';
import { Stats, Habit } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink],
  styles: [`
    :host { display: block; }
    .page { padding: 40px 48px 80px; max-width: 900px; animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both; }

    /* ── Greeting Banner ── */
    .greeting-banner {
      background: var(--glass-2);
      backdrop-filter: blur(20px) saturate(1.5);
      -webkit-backdrop-filter: blur(20px) saturate(1.5);
      border: 1px solid var(--border-2);
      border-radius: var(--r-xl);
      padding: 36px 40px;
      margin-bottom: 28px;
      position: relative;
      overflow: hidden;
    }
    .greeting-banner::before {
      content: '';
      position: absolute; inset: -1px;
      border-radius: var(--r-xl);
      padding: 1px;
      background: linear-gradient(135deg, rgba(99,102,241,0.25), transparent 50%, rgba(52,211,153,0.15));
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      -webkit-mask-composite: xor;
      pointer-events: none;
    }
    .greeting-banner::after {
      content: '';
      position: absolute;
      top: -80px; right: -40px;
      width: 250px; height: 250px;
      background: radial-gradient(circle, rgba(99,102,241,0.12), transparent 60%);
      border-radius: 50%;
      filter: blur(40px);
      pointer-events: none;
    }
    .greeting-eyebrow {
      font-size: 11px; font-weight: 600; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--accent-2);
      margin-bottom: 10px;
    }
    .greeting-title {
      font-family: var(--ff-head); font-size: 32px; font-weight: 600;
      letter-spacing: -0.02em; margin-bottom: 6px;
      background: linear-gradient(135deg, var(--text) 30%, var(--accent-3));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .greeting-sub { font-size: 14px; color: var(--text-2); position: relative; }

    /* ── Stats Grid ── */
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 36px; }
    .stat {
      background: var(--glass);
      backdrop-filter: blur(20px) saturate(1.5);
      -webkit-backdrop-filter: blur(20px) saturate(1.5);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      padding: 24px;
      transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
      animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both;
      position: relative;
      overflow: hidden;
    }
    .stat:nth-child(1) { animation-delay: 0.08s; }
    .stat:nth-child(2) { animation-delay: 0.14s; }
    .stat:nth-child(3) { animation-delay: 0.20s; }
    .stat:hover {
      border-color: var(--border-2);
      transform: translateY(-3px);
      box-shadow: var(--shadow);
    }
    .stat::after {
      content: '';
      position: absolute;
      width: 100px; height: 100px;
      border-radius: 50%;
      top: -30px; right: -20px;
      filter: blur(40px);
      pointer-events: none;
      opacity: 0.5;
    }
    .stat:nth-child(1)::after { background: rgba(99,102,241,0.15); }
    .stat:nth-child(2)::after { background: rgba(52,211,153,0.15); }
    .stat:nth-child(3)::after { background: rgba(251,191,36,0.15); }

    .stat-icon {
      width: 40px; height: 40px; border-radius: 11px;
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 18px;
    }
    .stat-icon svg { width: 18px; height: 18px; }
    .stat-icon.blue  { background: var(--gradient-primary); box-shadow: 0 4px 12px rgba(99,102,241,0.25); }
    .stat-icon.blue svg { stroke: white; }
    .stat-icon.green { background: var(--gradient-success); box-shadow: 0 4px 12px rgba(52,211,153,0.25); }
    .stat-icon.green svg { stroke: white; }
    .stat-icon.amber { background: var(--gradient-amber); box-shadow: 0 4px 12px rgba(251,191,36,0.25); }
    .stat-icon.amber svg { stroke: white; }

    .stat-num {
      font-family: var(--ff-head); font-size: 38px; font-weight: 700;
      line-height: 1; margin-bottom: 5px;
      letter-spacing: -0.02em;
    }
    .stat:nth-child(1) .stat-num { color: var(--accent-2); }
    .stat:nth-child(2) .stat-num { color: var(--green); }
    .stat:nth-child(3) .stat-num { color: var(--amber); }
    .stat-lbl { font-size: 13px; color: var(--text-2); font-weight: 500; }

    /* ── Section Headers ── */
    .section-row {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 16px;
    }
    .section-title {
      font-size: 11px; font-weight: 600; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--text-3);
    }
    .link {
      font-size: 12px; color: var(--accent-2); font-weight: 500;
      transition: color 0.2s;
      display: flex; align-items: center; gap: 4px;
    }
    .link:hover { color: var(--accent-3); }

    /* ── Today's Habits ── */
    .habits-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 40px; }
    .hcard {
      background: var(--glass);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      padding: 18px 20px;
      display: flex; align-items: center; gap: 14px;
      transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
      position: relative;
      overflow: hidden;
      animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both;
    }
    .hcard::before {
      content: '';
      position: absolute;
      left: 0; top: 0; bottom: 0;
      width: 3px;
      border-radius: 0 3px 3px 0;
      transition: opacity 0.3s ease;
      opacity: 0.7;
    }
    .hcard:hover {
      border-color: var(--border-2);
      transform: translateY(-2px);
      box-shadow: var(--shadow-sm);
    }
    .hcard.done { border-color: rgba(52,211,153,0.2); }
    .hcard.done::before { opacity: 1; }

    .dot {
      width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
      box-shadow: 0 0 8px currentColor;
    }
    .hc-title { font-size: 14px; font-weight: 500; flex: 1; }
    .hc-badge {
      font-size: 10px; font-weight: 600; letter-spacing: 0.05em;
      text-transform: uppercase; padding: 4px 10px; border-radius: 20px;
      transition: all 0.2s ease;
    }
    .hc-badge.done  { background: var(--green-soft); color: var(--green); }
    .hc-badge.pending { background: var(--surface-3); color: var(--text-3); }

    /* ── Quick Links ── */
    .quick { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
    .qbtn {
      background: var(--glass);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      padding: 22px;
      display: flex; flex-direction: column; gap: 12px;
      transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }
    .qbtn::before {
      content: '';
      position: absolute; inset: 0;
      background: var(--gradient-card);
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .qbtn:hover {
      border-color: var(--border-2);
      transform: translateY(-3px);
      box-shadow: var(--shadow);
    }
    .qbtn:hover::before { opacity: 1; }

    .qi {
      width: 42px; height: 42px; border-radius: 11px;
      display: flex; align-items: center; justify-content: center;
      position: relative;
    }
    .qi svg { width: 18px; height: 18px; }
    .qi.blue  { background: var(--gradient-primary); box-shadow: 0 4px 12px rgba(99,102,241,0.25); }
    .qi.blue svg { stroke: white; }
    .qi.green { background: var(--gradient-success); box-shadow: 0 4px 12px rgba(52,211,153,0.25); }
    .qi.green svg { stroke: white; }
    .qi.amber { background: var(--gradient-amber); box-shadow: 0 4px 12px rgba(251,191,36,0.25); }
    .qi.amber svg { stroke: white; }

    .ql { font-size: 14px; font-weight: 600; position: relative; }
    .qd { font-size: 12px; color: var(--text-2); position: relative; }

    .empty {
      font-size: 14px; color: var(--text-2); padding: 30px 0;
      text-align: center;
    }
    .empty a { color: var(--accent-2); font-weight: 500; }
    .empty a:hover { text-decoration: underline; }

    .loading-row {
      display: flex; align-items: center; gap: 10px;
      color: var(--text-2); font-size: 13px; padding: 60px 0;
    }
  `],
  template: `
    <div class="page">
      <!-- Greeting -->
      <div class="greeting-banner">
        <p class="greeting-eyebrow">Overview</p>
        <h1 class="greeting-title">{{ getGreeting() }}</h1>
        <p class="greeting-sub">Here's your habit summary for today. Keep up the momentum! 🔥</p>
      </div>

      <div class="loading-row" *ngIf="loading()"><span class="spinner"></span> Loading…</div>

      <ng-container *ngIf="!loading()">
        <!-- Stats -->
        <div class="stats">
          <div class="stat">
            <div class="stat-icon blue">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z"/>
              </svg>
            </div>
            <div class="stat-num">{{ stats()?.totalHabits ?? 0 }}</div>
            <div class="stat-lbl">Total Habits</div>
          </div>
          <div class="stat">
            <div class="stat-icon green">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
              </svg>
            </div>
            <div class="stat-num">{{ stats()?.todayCompleted ?? 0 }}</div>
            <div class="stat-lbl">Done Today</div>
          </div>
          <div class="stat">
            <div class="stat-icon amber">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"/>
              </svg>
            </div>
            <div class="stat-num">{{ stats()?.currentStreak ?? 0 }}</div>
            <div class="stat-lbl">Day Streak</div>
          </div>
        </div>

        <!-- Today's Habits -->
        <div class="section-row">
          <span class="section-title">Today's Habits</span>
          <a routerLink="/habits" class="link">Manage →</a>
        </div>

        <p class="empty" *ngIf="habits().length === 0">No habits yet. <a routerLink="/habits">Add your first one →</a></p>

        <div class="habits-grid" *ngIf="habits().length > 0">
          <div class="hcard" *ngFor="let h of habits(); let i = index"
               [class.done]="h.completedToday"
               [style.animation-delay]="(i * 0.06) + 's'"
               [style.--hcolor]="h.color">
            <div style="position:absolute;left:0;top:0;bottom:0;width:3px;border-radius:0 3px 3px 0" [style.background]="h.color"></div>
            <div class="dot" [style.background]="h.color" [style.color]="h.color"></div>
            <span class="hc-title">{{ h.title }}</span>
            <span class="hc-badge" [class.done]="h.completedToday" [class.pending]="!h.completedToday">
              {{ h.completedToday ? '✓ Done' : 'Pending' }}
            </span>
          </div>
        </div>

        <!-- Quick links -->
        <div class="section-row"><span class="section-title">Quick Actions</span></div>
        <div class="quick">
          <a routerLink="/habits" class="qbtn">
            <div class="qi blue"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg></div>
            <div class="ql">Manage Habits</div>
            <div class="qd">Add or complete habits</div>
          </a>
          <a routerLink="/history" class="qbtn">
            <div class="qi green"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg></div>
            <div class="ql">View History</div>
            <div class="qd">Browse completion logs</div>
          </a>
          <a routerLink="/activity" class="qbtn">
            <div class="qi amber"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"/></svg></div>
            <div class="ql">Activity Grid</div>
            <div class="qd">90-day heatmap</div>
          </a>
        </div>
      </ng-container>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private svc = inject(HabitService);
  stats = signal<Stats | null>(null);
  habits = signal<Habit[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.svc.getStats().subscribe({ next: s => this.stats.set(s), error: () => {} });
    this.svc.getHabits().subscribe({ next: h => { this.habits.set(h); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning ☀️';
    if (hour < 17) return 'Good Afternoon 🌤️';
    return 'Good Evening 🌙';
  }
}
