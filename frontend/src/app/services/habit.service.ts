import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Habit, HabitLog, Stats, DayActivity } from '../models/models';

const API = 'http://localhost:5000/api';

@Injectable({ providedIn: 'root' })
export class HabitService {
  constructor(private http: HttpClient) {}

  getHabits()           { return this.http.get<Habit[]>(`${API}/habits`); }
  createHabit(d: any)   { return this.http.post<Habit>(`${API}/habits`, d); }
  updateHabit(id: number, d: any) { return this.http.put<Habit>(`${API}/habits/${id}`, d); }
  deleteHabit(id: number)         { return this.http.delete(`${API}/habits/${id}`); }
  getLogs(habitId: number)        { return this.http.get<HabitLog[]>(`${API}/habits/${habitId}/logs`); }
  toggleLog(habitId: number, date: string) {
    return this.http.post<{ result: string }>(`${API}/habits/toggle`, { habitId, date });
  }
  getStats()    { return this.http.get<Stats>(`${API}/stats`); }
  getActivity() { return this.http.get<DayActivity[]>(`${API}/activity`); }
}
