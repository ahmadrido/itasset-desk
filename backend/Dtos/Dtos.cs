using System.ComponentModel.DataAnnotations;
using ItAssetDesk.Api.Models;

namespace ItAssetDesk.Api.Dtos;

public record ApiError(int Status, string Message, Dictionary<string, string[]>? Errors = null)
{
    public static ApiError Validation(string field, string message) =>
        new(400, "Validasi gagal. Periksa kembali isian Anda.",
            new Dictionary<string, string[]> { [field] = new[] { message } });
}

public class JwtOptions
{
    public string Issuer { get; set; } = "ItAssetDesk.Api";
    public string Audience { get; set; } = "ItAssetDesk.Web";
    public string Key { get; set; } = "";
    public int ExpiresMinutes { get; set; } = 120;
}

// ---------- Auth ----------
public class LoginRequest
{
    [Required(ErrorMessage = "Email wajib diisi.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Password wajib diisi.")]
    public string Password { get; set; } = "";
}

public class RegisterRequest
{
    [Required(ErrorMessage = "Nama lengkap wajib diisi."), StringLength(100)]
    public string FullName { get; set; } = "";

    [Required(ErrorMessage = "Email wajib diisi."), EmailAddress(ErrorMessage = "Format email tidak valid."), StringLength(120)]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Password wajib diisi."),
     StringLength(100, MinimumLength = 8, ErrorMessage = "Password minimal 8 karakter.")]
    public string Password { get; set; } = "";
}

public record UserInfo(int Id, string FullName, string Email, string Role);
public record AuthResponse(string Token, DateTime ExpiresAt, UserInfo User);

// ---------- Assets ----------
public class AssetRequest
{
    [Required(ErrorMessage = "Kode aset wajib diisi."), StringLength(20, ErrorMessage = "Kode aset maksimal 20 karakter.")]
    public string Code { get; set; } = "";

    [Required(ErrorMessage = "Nama aset wajib diisi."), StringLength(100, ErrorMessage = "Nama aset maksimal 100 karakter.")]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Kategori wajib dipilih.")]
    public AssetCategory? Category { get; set; }

    [StringLength(60, ErrorMessage = "Merek maksimal 60 karakter.")]
    public string? Brand { get; set; }

    [Required(ErrorMessage = "Lokasi wajib diisi."), StringLength(100, ErrorMessage = "Lokasi maksimal 100 karakter.")]
    public string Location { get; set; } = "";

    [Required(ErrorMessage = "Status wajib dipilih.")]
    public AssetStatus? Status { get; set; }

    [Required(ErrorMessage = "Kondisi wajib dipilih.")]
    public AssetCondition? Condition { get; set; }

    [StringLength(100, ErrorMessage = "Nama pengguna maksimal 100 karakter.")]
    public string? AssignedTo { get; set; }

    public DateOnly? PurchaseDate { get; set; }

    [StringLength(500, ErrorMessage = "Catatan maksimal 500 karakter.")]
    public string? Notes { get; set; }
}

public class AssetResponse
{
    public int Id { get; set; }
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public AssetCategory Category { get; set; }
    public string? Brand { get; set; }
    public string Location { get; set; } = "";
    public AssetStatus Status { get; set; }
    public AssetCondition Condition { get; set; }
    public string? AssignedTo { get; set; }
    public DateOnly? PurchaseDate { get; set; }
    public string? Notes { get; set; }
    public int OpenTicketCount { get; set; }
}

// ---------- Tickets ----------
public class CreateTicketRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Aset wajib dipilih.")]
    public int AssetId { get; set; }

    [Required(ErrorMessage = "Judul wajib diisi."), StringLength(120, ErrorMessage = "Judul maksimal 120 karakter.")]
    public string Title { get; set; } = "";

    [Required(ErrorMessage = "Deskripsi kendala wajib diisi."), StringLength(1000, ErrorMessage = "Deskripsi maksimal 1000 karakter.")]
    public string Description { get; set; } = "";

    [Required(ErrorMessage = "Prioritas wajib dipilih.")]
    public TicketPriority? Priority { get; set; }
}

public class UpdateTicketStatusRequest
{
    [Required(ErrorMessage = "Status wajib dipilih.")]
    public TicketStatus? Status { get; set; }
}

public class TicketResponse
{
    public int Id { get; set; }
    public int AssetId { get; set; }
    public string AssetCode { get; set; } = "";
    public string AssetName { get; set; } = "";
    public int ReportedById { get; set; }
    public string ReportedByName { get; set; } = "";
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public TicketPriority Priority { get; set; }
    public TicketStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
