namespace HabitFlow.DTOs;

public record CreateHabitDto(string Title, string Description, string Color);
public record UpdateHabitDto(string Title, string Description, string Color);
public record HabitDto(int Id, string Title, string Description, string Color, DateTime CreatedAt, int LogCount, bool CompletedToday);
public record HabitLogDto(int Id, int HabitId, DateTime Date);
public record LogToggleDto(int HabitId, string Date);
public record StatsDto(int TotalHabits, int TodayCompleted, int CurrentStreak);