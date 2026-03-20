namespace HabitFlow.Models;

public class Habit
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Color { get; set; } = "#6c8dff";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<HabitLog> Logs { get; set; } = new List<HabitLog>();
}