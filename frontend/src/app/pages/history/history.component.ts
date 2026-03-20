import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { HabitService } from '../../services/habit.service';
import { Habit, HabitLog } from '../../models/models';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  styles: [`
    :host { display: block; }
    .page { padding: 40px 48px 80px; max-width: 900px; animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both; }

    .head { margin-bottom: 36px; }
    .eyebrow {
      font-size: 11px; font-weight: 600; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--green); margin-bottom: 8px;
    }
    h1 {
      font-family: var(--ff-head); font-size: 34px; font-weight: 600;
      letter-spacing: -0.02em;
      background: linear-gradient(135deg, var(--text) 40%, var(--green-2));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .layout { display: grid; grid-template-columns: 260px 1fr; gap: 20px; align-items: start; }

    /* ── Habit Selector Panel ── */
    .panel {
      background: var(--glass-2);
      backdrop-filter: blur(24px) saturate(1.6);
      -webkit-backdrop-filter: blur(24px) saturate(1.6);
      border: 1px solid var(--border-2);
      border-radius: var(--r-xl);
      overflow: hidden;
    }
    .panel-head {
      padding: 18px 22px;
      border-bottom: 1px solid var(--border);
      font-size: 12px; font-weight: 600; letter-spacing: 0.08em;
      text-transform: uppercase; color: var(--text-2);
      display: flex; align-items: center; justify-content: space-between;
    }
    .count-badge {
      background: var(--accent-soft); color: var(--accent-2);
      font-size: 11px; padding: 2px 9px; border-radius: 20px; font-weight: 600;
    }

    .habit-row {
      display: flex; align-items: center; gap: 11px;
      padding: 13px 22px;
      border-bottom: 1px solid var(--border);
      cursor: pointer;
      transition: all 0.2s ease;
      color: var(--text-2); font-size: 13.5px; font-weight: 500;
      position: relative;
    }
    .habit-row:last-child { border-bottom: none; }
    .habit-row:hover { background: rgba(99,102,241,0.04); color: var(--text); }
    .habit-row.active {
      background: rgba(99,102,241,0.08);
      color: var(--accent-2);
    }
    .habit-row.active::before {
      content: '';
      position: absolute;
      left: 0; top: 50%;
      transform: translateY(-50%);
      width: 3px; height: 22px;
      background: var(--gradient-primary);
      border-radius: 0 3px 3px 0;
      box-shadow: 0 0 8px rgba(99,102,241,0.3);
    }
    .dot {
      width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
      box-shadow: 0 0 6px currentColor;
    }

    /* ── Log Panel ── */
    .log-panel {
      background: var(--glass);
      backdrop-filter: blur(20px) saturate(1.4);
      -webkit-backdrop-filter: blur(20px) saturate(1.4);
      border: 1px solid var(--border);
      border-radius: var(--r-xl);
      overflow: hidden;
    }

    /* Timeline style log entries */
    .log-row {
      display: flex; align-items: center; gap: 14px;
      padding: 16px 24px;
      border-bottom: 1px solid var(--border);
      transition: all 0.2s ease;
      animation: fadeUp 0.35s cubic-bezier(0.16,1,0.3,1) both;
      position: relative;
    }
    .log-row:last-child { border-bottom: none; }
    .log-row:hover { background: rgba(52,211,153,0.03); }

    /* Timeline connector */
    .log-row::before {
      content: '';
      position: absolute;
      left: 36px; top: 42px; bottom: -16px;
      width: 2px;
      background: var(--border);
    }
    .log-row:last-child::before { display: none; }

    .check-icon {
      width: 30px; height: 30px;
      background: var(--gradient-success);
      border-radius: 9px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 3px 10px rgba(52,211,153,0.2);
      position: relative;
      z-index: 1;
    }
    .check-icon svg { width: 14px; height: 14px; stroke: white; }
    .log-date { font-size: 14px; flex: 1; font-weight: 500; }
    .done-tag {
      font-size: 10px; font-weight: 600; letter-spacing: 0.06em;
      text-transform: uppercase;
      background: var(--green-soft); color: var(--green);
      padding: 4px 10px; border-radius: 20px;
    }

    /* ── Empty States ── */
    .empty-state {
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      padding: 60px 24px; gap: 12px;
      color: var(--text-2); text-align: center;
    }
    .empty-icon {
      width: 52px; height: 52px;
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 4px;
    }
    .empty-icon.blue { background: var(--accent-soft); }
    .empty-icon.blue svg { stroke: var(--accent-2); }
    .empty-icon.amber { background: var(--amber-soft); }
    .empty-icon.amber svg { stroke: var(--amber); }
    .empty-icon svg { width: 22px; height: 22px; opacity: 0.7; }
    .empty-state p { font-size: 14px; font-weight: 500; }
    .empty-state span { font-size: 12px; color: var(--text-3); }

    .loading-row { display: flex; align-items: center; gap: 10px; color: var(--text-2); font-size: 13px; padding: 40px 0; }
  `],
  template: `
    <div class="page">
      <div class="head">
        <p class="eyebrow">Logs</p>
        <h1>Habit History</h1>
      </div>

      <div class="loading-row" *ngIf="loading()"><span class="spinner"></span> Loading…</div>

      <div class="layout" *ngIf="!loading()">
        <div class="panel">
          <div class="panel-head">
            Select Habit
            <span class="count-badge">{{ habits().length }}</span>
          </div>
          <div class="habit-row" *ngFor="let h of habits()"
               [class.active]="selectedId() === h.id"
               (click)="select(h)">
            <div class="dot" [style.background]="h.color" [style.color]="h.color"></div>
            {{ h.title }}
          </div>
        </div>

        <div class="log-panel">
          <div class="panel-head">
            Completion Logs
            <span class="count-badge" *ngIf="logs().length > 0">{{ logs().length }}</span>
          </div>

          <!-- No habit selected -->
          <div class="empty-state" *ngIf="!selectedId()">
            <div class="empty-icon blue">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59"/>
              </svg>
            </div>
            <p>Select a habit to view logs</p>
            <span>Choose from the list on the left</span>
          </div>

          <!-- Habit selected but no logs -->
          <div class="empty-state" *ngIf="selectedId() && logs().length === 0">
            <div class="empty-icon amber">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5"/>
              </svg>
            </div>
            <p>No completions yet</p>
            <span>Start completing this habit to build your log</span>
          </div>

          <!-- Log entries (timeline) -->
          <div class="log-row" *ngFor="let log of logs(); let i = index"
               [style.animation-delay]="(i * 0.04) + 's'">
            <div class="check-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/>
              </svg>
            </div>
            <span class="log-date">{{ log.date | date:'MMMM d, yyyy' }}</span>
            <span class="done-tag">Completed</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class HistoryComponent implements OnInit {
  private svc = inject(HabitService);
  habits = signal<Habit[]>([]);
  logs = signal<HabitLog[]>([]);
  selectedId = signal<number | null>(null);
  loading = signal(true);

  ngOnInit() {
    this.svc.getHabits().subscribe({ next: h => { this.habits.set(h); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  select(h: Habit) {
    this.selectedId.set(h.id);
    this.svc.getLogs(h.id).subscribe({ next: l => this.logs.set(l) });
  }
}
