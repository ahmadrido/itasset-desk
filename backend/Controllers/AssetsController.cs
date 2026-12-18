using ItAssetDesk.Api.Data;
using ItAssetDesk.Api.Dtos;
using ItAssetDesk.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ItAssetDesk.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/assets")]
public class AssetsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<AssetResponse>>> GetAll(
        [FromQuery] string? search, [FromQuery] AssetStatus? status, [FromQuery] AssetCategory? category)
    {
        var query = db.Assets.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(a =>
                a.Code.ToLower().Contains(s) ||
                a.Name.ToLower().Contains(s) ||
                a.Location.ToLower().Contains(s) ||
                (a.Brand != null && a.Brand.ToLower().Contains(s)) ||
                (a.AssignedTo != null && a.AssignedTo.ToLower().Contains(s)));
        }
        if (status is not null) query = query.Where(a => a.Status == status);
        if (category is not null) query = query.Where(a => a.Category == category);

        var items = await query
            .OrderBy(a => a.Code)
            .Select(a => new AssetResponse
            {
                Id = a.Id, Code = a.Code, Name = a.Name, Category = a.Category, Brand = a.Brand,
                Location = a.Location, Status = a.Status, Condition = a.Condition,
                AssignedTo = a.AssignedTo, PurchaseDate = a.PurchaseDate, Notes = a.Notes,
                OpenTicketCount = a.Tickets.Count(t => t.Status != TicketStatus.Resolved)
            })
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<AssetResponse>> GetById(int id)
    {
        var asset = await db.Assets.AsNoTracking()
            .Where(a => a.Id == id)
            .Select(a => new AssetResponse
            {
                Id = a.Id, Code = a.Code, Name = a.Name, Category = a.Category, Brand = a.Brand,
                Location = a.Location, Status = a.Status, Condition = a.Condition,
                AssignedTo = a.AssignedTo, PurchaseDate = a.PurchaseDate, Notes = a.Notes,
                OpenTicketCount = a.Tickets.Count(t => t.Status != TicketStatus.Resolved)
            })
            .FirstOrDefaultAsync();

        return asset is null ? NotFound(new ApiError(404, "Aset tidak ditemukan.")) : Ok(asset);
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<AssetResponse>> Create(AssetRequest request)
    {
        var code = request.Code.Trim().ToUpperInvariant();
        if (await db.Assets.AnyAsync(a => a.Code == code))
            return BadRequest(ApiError.Validation("code", "Kode aset sudah digunakan."));

        var asset = new Asset { Code = code };
        Apply(asset, request);
        db.Assets.Add(asset);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = asset.Id }, ToResponse(asset, 0));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<AssetResponse>> Update(int id, AssetRequest request)
    {
        var asset = await db.Assets.FindAsync(id);
        if (asset is null) return NotFound(new ApiError(404, "Aset tidak ditemukan."));

        var code = request.Code.Trim().ToUpperInvariant();
        if (await db.Assets.AnyAsync(a => a.Code == code && a.Id != id))
            return BadRequest(ApiError.Validation("code", "Kode aset sudah digunakan."));

        asset.Code = code;
        Apply(asset, request);
        await db.SaveChangesAsync();

        var open = await db.Tickets.CountAsync(t => t.AssetId == id && t.Status != TicketStatus.Resolved);
        return Ok(ToResponse(asset, open));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id)
    {
        var asset = await db.Assets.FindAsync(id);
        if (asset is null) return NotFound(new ApiError(404, "Aset tidak ditemukan."));

        db.Assets.Remove(asset); // tiket terkait ikut terhapus (cascade)
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static void Apply(Asset asset, AssetRequest r)
    {
        asset.Name = r.Name.Trim();
        asset.Category = r.Category!.Value;
        asset.Brand = string.IsNullOrWhiteSpace(r.Brand) ? null : r.Brand.Trim();
        asset.Location = r.Location.Trim();
        asset.Status = r.Status!.Value;
        asset.Condition = r.Condition!.Value;
        asset.AssignedTo = string.IsNullOrWhiteSpace(r.AssignedTo) ? null : r.AssignedTo.Trim();
        asset.PurchaseDate = r.PurchaseDate;
        asset.Notes = string.IsNullOrWhiteSpace(r.Notes) ? null : r.Notes.Trim();
    }

    private static AssetResponse ToResponse(Asset a, int openTickets) => new()
    {
        Id = a.Id, Code = a.Code, Name = a.Name, Category = a.Category, Brand = a.Brand,
        Location = a.Location, Status = a.Status, Condition = a.Condition,
        AssignedTo = a.AssignedTo, PurchaseDate = a.PurchaseDate, Notes = a.Notes,
        OpenTicketCount = openTickets
    };
}
