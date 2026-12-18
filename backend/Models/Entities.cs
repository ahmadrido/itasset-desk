namespace ItAssetDesk.Api.Models;

public static class Roles
{
    public const string Admin = "Admin";
    public const string Staff = "Staff";
}

public enum AssetCategory { Laptop, Router, Printer, Monitor, Server, Other }
public enum AssetStatus { Available, InUse, UnderMaintenance, Retired }
public enum AssetCondition { Good, Fair, Poor }
public enum TicketPriority { Low, Medium, High }
public enum TicketStatus { Open, InProgress, Resolved }

public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = Roles.Staff;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Asset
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
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Ticket> Tickets { get; set; } = new();
}

public class Ticket
{
    public int Id { get; set; }
    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;
    public int ReportedById { get; set; }
    public User ReportedBy { get; set; } = null!;
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public TicketPriority Priority { get; set; }
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
