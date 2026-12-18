using ItAssetDesk.Api.Data;
using ItAssetDesk.Api.Dtos;
using ItAssetDesk.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ItAssetDesk.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/tickets")]
public class TicketsController(AppDbContext db) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirst("uid")!.Value);

    [HttpGet]
    public async Task<ActionResult<List<TicketResponse>>> GetAll([FromQuery] TicketStatus? status)
    {
        var query = db.Tickets.AsNoTracking().AsQueryable();

        // Admin melihat semua tiket; Staff hanya tiket yang ia laporkan.
        if (!User.IsInRole(Roles.Admin))
        {
            var uid = CurrentUserId;
            query = query.Where(t => t.ReportedById == uid);
        }
        if (status is not null) query = query.Where(t => t.Status == status);

        var items = await query
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TicketResponse
            {
                Id = t.Id, AssetId = t.AssetId, AssetCode = t.Asset.Code, AssetName = t.Asset.Name,
                ReportedById = t.ReportedById, ReportedByName = t.ReportedBy.FullName,
                Title = t.Title, Description = t.Description, Priority = t.Priority, Status = t.Status,
                CreatedAt = t.CreatedAt, UpdatedAt = t.UpdatedAt
            })
            .ToListAsync();

        return Ok(items);
    }

    [HttpPost]
    public async Task<ActionResult<TicketResponse>> Create(CreateTicketRequest request)
    {
        var asset = await db.Assets.FindAsync(request.AssetId);
        if (asset is null)
            return BadRequest(ApiError.Validation("assetId", "Aset yang dipilih tidak ditemukan."));

        var ticket = new Ticket
        {
            AssetId = asset.Id,
            ReportedById = CurrentUserId,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Priority = request.Priority!.Value,
            Status = TicketStatus.Open
        };
        db.Tickets.Add(ticket);
        await db.SaveChangesAsync();

        var response = await Project(ticket.Id);
        return StatusCode(StatusCodes.Status201Created, response);
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<TicketResponse>> UpdateStatus(int id, UpdateTicketStatusRequest request)
    {
        var ticket = await db.Tickets.Include(t => t.Asset).FirstOrDefaultAsync(t => t.Id == id);
        if (ticket is null) return NotFound(new ApiError(404, "Tiket tidak ditemukan."));

        var newStatus = request.Status!.Value;
        ticket.Status = newStatus;
        ticket.UpdatedAt = DateTime.UtcNow;

        // Sinkronisasi status aset: tiket dikerjakan -> aset "UnderMaintenance",
        // tiket selesai & tidak ada tiket aktif lain -> aset kembali "Available".
        if (newStatus == TicketStatus.InProgress && ticket.Asset.Status != AssetStatus.Retired)
        {
            ticket.Asset.Status = AssetStatus.UnderMaintenance;
        }
        else if (newStatus == TicketStatus.Resolved && ticket.Asset.Status == AssetStatus.UnderMaintenance)
        {
            var otherActive = await db.Tickets.AnyAsync(t =>
                t.AssetId == ticket.AssetId && t.Id != ticket.Id && t.Status == TicketStatus.InProgress);
            if (!otherActive) ticket.Asset.Status = AssetStatus.Available;
        }

        await db.SaveChangesAsync();
        return Ok(await Project(ticket.Id));
    }

    private Task<TicketResponse> Project(int id) =>
        db.Tickets.AsNoTracking()
            .Where(t => t.Id == id)
            .Select(t => new TicketResponse
            {
                Id = t.Id, AssetId = t.AssetId, AssetCode = t.Asset.Code, AssetName = t.Asset.Name,
                ReportedById = t.ReportedById, ReportedByName = t.ReportedBy.FullName,
                Title = t.Title, Description = t.Description, Priority = t.Priority, Status = t.Status,
                CreatedAt = t.CreatedAt, UpdatedAt = t.UpdatedAt
            })
            .FirstAsync();
}
