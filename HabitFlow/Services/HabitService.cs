using HabitFlow.Data;
using HabitFlow.DTOs;
using HabitFlow.Models;
using Microsoft.EntityFrameworkCore;

namespace HabitFlow.Services;

public class HabitService(AppDbContext db)
{
    public async Task<List<HabitDto>> GetAllAsync()
    {
        var today = DateTime.UtcNow.Date;
        return await db.Habits
            .Include(h => h.Logs)
            .OrderByDescending(h => h.CreatedAt)
            .Select(h => new HabitDto(
                h.Id, h.Title, h.Description, h.Color, h.CreatedAt,
                h.Logs.Count,
                h.Logs.Any(l => l.Date.Date == today)
            ))
            .ToListAsync();
    }

    public async Task<HabitDto?> GetAsync(int id)
    {
        var today = DateTime.UtcNow.Date;
        var h = await db.Habits.Include(h => h.Logs).FirstOrDefaultAsync(h => h.Id == id);
        if (h == null) return null;
        return new HabitDto(h.Id, h.Title, h.Description, h.Color, h.CreatedAt,
            h.Logs.Count, h.Logs.Any(l => l.Date.Date == today));
    }

    public async Task<HabitDto> CreateAsync(CreateHabitDto dto)
    {
        var h = new Habit { Title = dto.Title, Description = dto.Description, Color = dto.Color };
        db.Habits.Add(h); //Add habit
        await db.SaveChangesAsync();
        return new HabitDto(h.Id, h.Title, h.Description, h.Color, h.CreatedAt, 0, false);
    }


    public async Task<HabitDto?> UpdateAsync(int id, UpdateHabitDto dto)
    {
        var h = await db.Habits.FindAsync(id);
        if (h == null) return null;
        h.Title = dto.Title; h.Description = dto.Description; h.Color = dto.Color;
        await db.SaveChangesAsync();
        return await GetAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var h = await db.Habits.FindAsync(id);
        if (h == null) return false;
        db.Habits.Remove(h);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<List<HabitLogDto>> GetLogsAsync(int habitId)
    {
        return await db.HabitLogs
            .Where(l => l.HabitId == habitId)
            .OrderByDescending(l => l.Date)
            .Select(l => new HabitLogDto(l.Id, l.HabitId, l.Date))
            .ToListAsync();
    }

    public async Task<string> ToggleLogAsync(int habitId, DateTime date)
    {
        var d = date.Date;
        var existing = await db.HabitLogs.FirstOrDefaultAsync(l => l.HabitId == habitId && l.Date == d);
        if (existing != null)
        {
            db.HabitLogs.Remove(existing);
            await db.SaveChangesAsync();
            return "removed";
        }
        db.HabitLogs.Add(new HabitLog { HabitId = habitId, Date = d });
        await db.SaveChangesAsync();
        return "added";
    }

    public async Task<StatsDto> GetStatsAsync()
    {
        var today = DateTime.UtcNow.Date;
        var habits = await db.Habits.Include(h => h.Logs).ToListAsync();
        var todayDone = habits.Count(h => h.Logs.Any(l => l.Date.Date == today));

        var allDates = habits
            .SelectMany(h => h.Logs.Select(l => l.Date.Date))
            .Distinct()
            .OrderByDescending(d => d)
            .ToList();

        int streak = 0;
        var check = today;
        foreach (var d in allDates)
        {
            if (d == check) { streak++; check = check.AddDays(-1); }
            else if (d < check) break;
        }

        return new StatsDto(habits.Count, todayDone, streak);
    }

    public async Task<List<object>> GetActivityAsync()
    {
        var from = DateTime.UtcNow.Date.AddDays(-89);
        var logs = await db.HabitLogs
            .Where(l => l.Date >= from)
            .GroupBy(l => l.Date)
            .Select(g => new { date = g.Key.ToString("yyyy-MM-dd"), count = g.Count() })
            .ToListAsync();

        var result = new List<object>();
        for (int i = 89; i >= 0; i--)
        {
            var d = DateTime.UtcNow.Date.AddDays(-i).ToString("yyyy-MM-dd");
            var found = logs.FirstOrDefault(l => l.date == d);
            result.Add(new { date = d, count = found?.count ?? 0 });
        }
        return result;
    }
}