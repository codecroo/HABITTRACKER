import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabitService } from '../../services/habit.service';
import { Habit } from '../../models/models';

const COLORS = ['#6366f1','#34d399','#fbbf24','#f87171','#a78bfa','#fb923c','#38bdf8','#f472b6'];

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule],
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
      letter-spacing: -0.02em;
      background: linear-gradient(135deg, var(--text) 40%, var(--accent-3));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .layout { display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: start; }

    /* ── Add Form ── */
    .form-card {
      background: var(--glass-2);
      backdrop-filter: blur(24px) saturate(1.6);
      -webkit-backdrop-filter: blur(24px) saturate(1.6);
      border: 1px solid var(--border-2);
      border-radius: var(--r-xl);
      padding: 28px;
      position: relative;
      overflow: hidden;
    }
    .form-card::before {
      content: '';
      position: absolute; inset: -1px;
      border-radius: var(--r-xl);
      padding: 1px;
      background: linear-gradient(160deg, rgba(99,102,241,0.2), transparent 50%);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      -webkit-mask-composite: xor;
      pointer-events: none;
    }
    .form-title {
      font-size: 14px; font-weight: 600; margin-bottom: 22px;
      color: var(--text);
      display: flex; align-items: center; gap: 8px;
    }
    .form-title-icon {
      width: 28px; height: 28px;
      background: var(--gradient-primary);
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
    }
    .form-title-icon svg { width: 14px; height: 14px; stroke: white; }

    .field { margin-bottom: 16px; }
    label {
      display: block; font-size: 11px; font-weight: 600;
      letter-spacing: 0.06em; text-transform: uppercase;
      color: var(--text-2); margin-bottom: 7px;
    }
    input, textarea {
      width: 100%;
      background: rgba(10, 13, 22, 0.7);
      border: 1px solid var(--border-2);
      border-radius: var(--r);
      padding: 12px 14px;
      color: var(--text); font-family: var(--ff-sans); font-size: 13.5px;
      outline: none;
      transition: all 0.25s ease;
      resize: none;
    }
    input:focus, textarea:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft), 0 0 15px rgba(99,102,241,0.08);
    }
    input::placeholder, textarea::placeholder { color: var(--text-3); }

    /* Color picker */
    .colors { display: flex; flex-wrap: wrap; gap: 10px; }
    .color-dot {
      width: 28px; height: 28px; border-radius: 50%;
      cursor: pointer; border: 2.5px solid transparent;
      transition: all 0.2s cubic-bezier(0.4,0,0.2,1);
      position: relative;
    }
    .color-dot:hover { transform: scale(1.15); }
    .color-dot.selected {
      border-color: white;
      transform: scale(1.15);
      box-shadow: 0 0 12px currentColor;
    }

    .add-btn {
      width: 100%; padding: 13px;
      background: var(--gradient-primary);
      color: white; border: none; border-radius: var(--r);
      font-family: var(--ff-sans); font-size: 14px; font-weight: 600;
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
      margin-top: 6px;
      box-shadow: 0 4px 15px rgba(99,102,241,0.25);
      display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .add-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 25px rgba(99,102,241,0.35);
    }
    .add-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    /* ── Habit List ── */
    .list { display: flex; flex-direction: column; gap: 12px; }

    .hcard {
      background: var(--glass);
      backdrop-filter: blur(16px) saturate(1.4);
      -webkit-backdrop-filter: blur(16px) saturate(1.4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      padding: 20px 22px;
      display: flex; align-items: center; gap: 16px;
      transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
      animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both;
      position: relative;
      overflow: hidden;
    }
    .hcard:hover {
      border-color: var(--border-2);
      transform: translateY(-2px);
      box-shadow: var(--shadow);
    }
    .hcard.done { border-color: rgba(52,211,153,0.2); }

    .hc-color-bar {
      position: absolute;
      left: 0; top: 0; bottom: 0;
      width: 3px; border-radius: 0 3px 3px 0;
    }

    .hc-dot {
      width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0;
      box-shadow: 0 0 8px currentColor;
    }
    .hc-info { flex: 1; min-width: 0; }
    .hc-title { font-size: 14.5px; font-weight: 600; }
    .hc-desc {
      font-size: 12.5px; color: var(--text-2); margin-top: 3px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .hc-count {
      font-size: 11px; color: var(--text-3); margin-top: 5px;
      display: flex; align-items: center; gap: 6px;
    }
    .count-bar {
      width: 60px; height: 3px; background: var(--surface-3); border-radius: 2px;
      overflow: hidden;
    }
    .count-fill {
      height: 100%; border-radius: 2px;
      transition: width 0.5s ease;
    }

    .hc-actions { display: flex; gap: 8px; }
    .icon-btn {
      width: 36px; height: 36px; border-radius: 10px; border: none;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.2s ease;
      background: var(--surface-2);
    }
    .icon-btn svg { width: 16px; height: 16px; }
    .icon-btn.complete { color: var(--green); stroke: var(--green); }
    .icon-btn.complete:hover { background: var(--green-soft); box-shadow: 0 0 12px rgba(52,211,153,0.15); }
    .icon-btn.complete.done { background: var(--green-soft); }
    .icon-btn.del { color: var(--red); stroke: var(--red); }
    .icon-btn.del:hover { background: var(--red-soft); }

    .empty {
      font-size: 14px; color: var(--text-2); padding: 50px 24px; text-align: center;
      background: var(--glass); backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      display: flex; flex-direction: column; align-items: center; gap: 12px;
    }
    .empty-icon {
      width: 56px; height: 56px; border-radius: 16px;
      background: var(--accent-soft);
      display: flex; align-items: center; justify-content: center;
    }
    .empty-icon svg { width: 24px; height: 24px; stroke: var(--accent-2); }

    .loading-row { display: flex; align-items: center; gap: 10px; color: var(--text-2); font-size: 13px; padding: 40px 0; }
  `],
  template: `
    <div class="page">
      <div class="head">
        <p class="eyebrow">Manage</p>
        <h1>My Habits</h1>
      </div>

      <div class="layout">
        <!-- Add Habit Form -->
        <div class="form-card">
          <p class="form-title">
            <span class="form-title-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
              </svg>
            </span>
            New Habit
          </p>
          <div class="field">
            <label>Title</label>
            <input type="text" [(ngModel)]="newTitle" placeholder="e.g. Morning run" />
          </div>
          <div class="field">
            <label>Description</label>
            <textarea rows="2" [(ngModel)]="newDesc" placeholder="Optional note…"></textarea>
          </div>
          <div class="field">
            <label>Color</label>
            <div class="colors">
              <div
                *ngFor="let c of colors"
                class="color-dot"
                [class.selected]="newColor === c"
                [style.background]="c"
                [style.color]="c"
                (click)="newColor = c">
              </div>
            </div>
          </div>
          <button class="add-btn" (click)="add()" [disabled]="!newTitle.trim() || adding()">
            {{ adding() ? 'Adding…' : '+ Add Habit' }}
          </button>
        </div>

        <!-- Habit List -->
        <div>
          <div class="loading-row" *ngIf="loading()"><span class="spinner"></span> Loading…</div>

          <div class="empty" *ngIf="!loading() && habits().length === 0">
            <div class="empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
              </svg>
            </div>
            <span>No habits yet. Add your first one!</span>
          </div>

          <div class="list" *ngIf="!loading()">
            <div class="hcard" *ngFor="let h of habits(); let i = index"
                 [class.done]="h.completedToday"
                 [style.animation-delay]="(i * 0.05) + 's'">
              <div class="hc-color-bar" [style.background]="h.color"></div>
              <div class="hc-dot" [style.background]="h.color" [style.color]="h.color"></div>
              <div class="hc-info">
                <div class="hc-title">{{ h.title }}</div>
                <div class="hc-desc" *ngIf="h.description">{{ h.description }}</div>
                <div class="hc-count">
                  {{ h.logCount }} completions
                  <div class="count-bar">
                    <div class="count-fill" [style.width]="getBarWidth(h.logCount)" [style.background]="h.color"></div>
                  </div>
                </div>
              </div>
              <div class="hc-actions">
                <button class="icon-btn complete" [class.done]="h.completedToday" (click)="toggle(h)" title="Toggle today">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/>
                  </svg>
                </button>
                <button class="icon-btn del" (click)="delete(h.id)" title="Delete">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class HabitsComponent implements OnInit {
  private svc = inject(HabitService);
  habits = signal<Habit[]>([]);
  loading = signal(true);
  adding = signal(false);
  colors = COLORS;
  newTitle = ''; newDesc = ''; newColor = COLORS[0];

  ngOnInit() { this.load(); }

  load() {
    this.svc.getHabits().subscribe({ next: h => { this.habits.set(h); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  add() {
    if (!this.newTitle.trim()) return;
    this.adding.set(true);
    this.svc.createHabit({ title: this.newTitle.trim(), description: this.newDesc.trim(), color: this.newColor })
      .subscribe({ next: () => { this.newTitle = ''; this.newDesc = ''; this.newColor = COLORS[0]; this.adding.set(false); this.load(); }, error: () => this.adding.set(false) });
  }

  toggle(h: Habit) {
    const today = new Date().toISOString().split('T')[0];
    this.svc.toggleLog(h.id, today).subscribe({ next: () => this.load() });
  }

  delete(id: number) {
    if (!confirm('Delete this habit and all its logs?')) return;
    this.svc.deleteHabit(id).subscribe({ next: () => this.load() });
  }

  getBarWidth(count: number): string {
    const max = Math.max(...this.habits().map(h => h.logCount), 1);
    return Math.min((count / max) * 100, 100) + '%';
  }
}
