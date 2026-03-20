using HabitFlow.DTOs;
using HabitFlow.Services;
using Microsoft.AspNetCore.Mvc;

namespace HabitFlow.Controllers;

[ApiController]
[Route("api/habits")]
public class HabitsController(HabitService svc) : ControllerBase
{
    //GET /api/habits = Get all habits
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await svc.GetAllAsync());

    //GET /api/habits/{id} = Get a single habit
    [HttpGet("{id}")]
    public async Task<IActionResult> Get(int id)
    {
        var h = await svc.GetAsync(id);
        return h == null ? NotFound() : Ok(h);
    }

    //POST /api/habits = Create a new habit
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateHabitDto dto) =>
        Ok(await svc.CreateAsync(dto));

    //PUT /api/habits/{id} = Update an existing habit
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateHabitDto dto)
    {
        var h = await svc.UpdateAsync(id, dto);
        return h == null ? NotFound() : Ok(h);
    }

    //DELETE /api/habits/{id} = Delete a habit
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id) =>
        await svc.DeleteAsync(id) ? NoContent() : NotFound();

    //GET /api/habits/{id}/logs = Get logs for a habit
    [HttpGet("{id}/logs")]
    public async Task<IActionResult> GetLogs(int id) => Ok(await svc.GetLogsAsync(id));

    //POST /api/habits/toggle = Mark habit complete or undo completion
    [HttpPost("toggle")]
    public async Task<IActionResult> Toggle([FromBody] LogToggleDto dto)
    {
        var result = await svc.ToggleLogAsync(dto.HabitId, DateTime.Parse(dto.Date));
        return Ok(new { result });
    }

    //GET /api/stats = Get dashboard statistics
    [HttpGet("/api/stats")]
    public async Task<IActionResult> Stats() => Ok(await svc.GetStatsAsync());

    //GET /api/activity = Get last 90 days activity data
    [HttpGet("/api/activity")]
    public async Task<IActionResult> Activity() => Ok(await svc.GetActivityAsync());
}