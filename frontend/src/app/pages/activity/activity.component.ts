import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor, NgClass } from '@angular/common';
import { HabitService } from '../../services/habit.service';
import { DayActivity } from '../../models/models';

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [NgIf, NgFor, NgClass],
  styles: [`
    :host { display: block; }
    .page { padding: 40px 48px 80px; max-width: 900px; animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both; }

    .head { margin-bottom: 36px; }
    .eyebrow {
      font-size: 11px; font-weight: 600; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--accent-2); margin-bottom: 8px;
    }
    h1 {
      font-family: var(--ff-head); font-size: 34px; font-weight: 600;
      letter-spacing: -0.02em; margin-bottom: 6px;
      background: linear-gradient(135deg, var(--text) 40%, var(--accent-3));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .sub { font-size: 14px; color: var(--text-2); }

    .card {
      background: var(--glass-2);
      backdrop-filter: blur(24px) saturate(1.6);
      -webkit-backdrop-filter: blur(24px) saturate(1.6);
      border: 1px solid var(--border-2);
      border-radius: var(--r-xl);
      padding: 32px;
      position: relative;
      overflow: hidden;
    }
    .card::before {
      content: '';
      position: absolute; inset: -1px;
      border-radius: var(--r-xl);
      padding: 1px;
      background: linear-gradient(160deg, rgba(52,211,153,0.15), transparent 40%, transparent 70%, rgba(99,102,241,0.1));
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      -webkit-mask-composite: xor;
      pointer-events: none;
    }

    .card-head {
      display: flex; align-items: flex-start; justify-content: space-between;
      margin-bottom: 28px;
    }
    .card-title { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
    .card-sub { font-size: 13px; color: var(--text-2); }

    .legend { display: flex; align-items: center; gap: 7px; font-size: 11px; color: var(--text-3); }
    .l-cells { display: flex; gap: 4px; }
    .l-cell { width: 14px; height: 14px; border-radius: 4px; }

    /* ── Heatmap Grid ── */
    .grid {
      display: grid;
      grid-template-columns: repeat(18, 1fr);
      gap: 5px;
    }
    .cell {
      aspect-ratio: 1; border-radius: 5px;
      background: rgba(22, 28, 48, 0.6);
      cursor: pointer;
      transition: all 0.15s cubic-bezier(0.4,0,0.2,1);
      border: 1px solid transparent;
    }
    .cell:hover {
      transform: scale(1.35);
      z-index: 2;
      border-color: rgba(255,255,255,0.1);
      box-shadow: 0 0 12px rgba(0,0,0,0.3);
    }
    .l1 { background: rgba(52,211,153,0.15); box-shadow: inset 0 0 4px rgba(52,211,153,0.05); }
    .l2 { background: rgba(52,211,153,0.4); box-shadow: inset 0 0 6px rgba(52,211,153,0.1); }
    .l3 {
      background: linear-gradient(135deg, #10b981, #34d399);
      box-shadow: 0 0 8px rgba(52,211,153,0.2);
    }
    .l1:hover { box-shadow: 0 0 12px rgba(52,211,153,0.15); }
    .l2:hover { box-shadow: 0 0 12px rgba(52,211,153,0.25); }
    .l3:hover { box-shadow: 0 0 16px rgba(52,211,153,0.35); }

    /* ── Summary ── */
    .summary {
      display: flex; gap: 24px; margin-top: 24px;
      padding-top: 24px; border-top: 1px solid var(--border);
    }
    .s-item {
      display: flex; align-items: center; gap: 9px;
      font-size: 12.5px; color: var(--text-2); font-weight: 500;
    }
    .s-dot { width: 12px; height: 12px; border-radius: 4px; }

    /* ── Tooltip ── */
    .tooltip {
      position: fixed;
      background: var(--glass-2);
      backdrop-filter: blur(20px) saturate(1.6);
      -webkit-backdrop-filter: blur(20px) saturate(1.6);
      border: 1px solid var(--border-2);
      color: var(--text); padding: 10px 14px;
      border-radius: var(--r);
      font-size: 12px; pointer-events: none;
      box-shadow: var(--shadow-lg);
      z-index: 999; white-space: nowrap;
      animation: scaleIn 0.12s ease;
    }
    .tooltip strong {
      display: block; color: var(--text-3);
      font-size: 10px; font-weight: 600;
      letter-spacing: 0.08em; text-transform: uppercase;
      margin-bottom: 3px;
    }
    .tooltip .n { color: var(--green); font-weight: 700; font-size: 14px; }

    .loading-row { display: flex; align-items: center; gap: 10px; color: var(--text-2); font-size: 13px; padding: 40px 0; }
  `],
  template: `
    <div class="page">
      <div class="head">
        <p class="eyebrow">Heatmap</p>
        <h1>Activity</h1>
        <p class="sub">Your habit completions over the last 90 days.</p>
      </div>

      <div class="loading-row" *ngIf="loading()"><span class="spinner"></span> Loading…</div>

      <div class="card" *ngIf="!loading()">
        <div class="card-head">
          <div>
            <div class="card-title">Completion Grid</div>
            <div class="card-sub">90-day overview</div>
          </div>
          <div class="legend">
            <span>Less</span>
            <div class="l-cells">
              <div class="l-cell" style="background:rgba(22,28,48,0.6)"></div>
              <div class="l-cell" style="background:rgba(52,211,153,0.15)"></div>
              <div class="l-cell" style="background:rgba(52,211,153,0.4)"></div>
              <div class="l-cell" style="background:linear-gradient(135deg,#10b981,#34d399)"></div>
            </div>
            <span>More</span>
          </div>
        </div>

        <div class="grid">
          <div
            *ngFor="let d of days()"
            class="cell"
            [ngClass]="level(d.count)"
            (mouseenter)="showTip(d, $event)"
            (mouseleave)="tip = false">
          </div>
        </div>

        <div class="summary">
          <div class="s-item"><div class="s-dot" style="background:rgba(52,211,153,0.15)"></div>1 habit</div>
          <div class="s-item"><div class="s-dot" style="background:rgba(52,211,153,0.4)"></div>2 habits</div>
          <div class="s-item"><div class="s-dot" style="background:linear-gradient(135deg,#10b981,#34d399)"></div>3+ habits</div>
        </div>
      </div>
    </div>

    <div class="tooltip" *ngIf="tip" [style.left.px]="tipX" [style.top.px]="tipY">
      <strong>{{ tipDate }}</strong>
      <span class="n">{{ tipCount }}</span> habit{{ tipCount !== 1 ? 's' : '' }} completed
    </div>
  `
})
export class ActivityComponent implements OnInit {
  private svc = inject(HabitService);
  days = signal<DayActivity[]>([]);
  loading = signal(true);
  tip = false; tipX = 0; tipY = 0; tipDate = ''; tipCount = 0;

  ngOnInit() {
    this.svc.getActivity().subscribe({ next: d => { this.days.set(d); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  level(count: number) {
    if (count === 0) return '';
    if (count === 1) return 'l1';
    if (count === 2) return 'l2';
    return 'l3';
  }

  showTip(d: DayActivity, e: MouseEvent) {
    this.tip = true; this.tipDate = d.date; this.tipCount = d.count;
    this.tipX = e.clientX + 14; this.tipY = e.clientY - 50;
  }
}