using ItAssetDesk.Api.Models;

namespace ItAssetDesk.Api.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Users.Any()) return;

        var admin = new User
        {
            FullName = "Admin IT Support",
            Email = "admin@itdesk.local",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            Role = Roles.Admin
        };
        var staff = new User
        {
            FullName = "Budi Santoso",
            Email = "staff@itdesk.local",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Staff123!"),
            Role = Roles.Staff
        };
        db.Users.AddRange(admin, staff);

        Asset A(string code, string name, AssetCategory cat, string brand, string loc,
                AssetStatus st, AssetCondition cond, string? who, string date, string? notes = null) => new()
        {
            Code = code, Name = name, Category = cat, Brand = brand, Location = loc,
            Status = st, Condition = cond, AssignedTo = who,
            PurchaseDate = DateOnly.Parse(date), Notes = notes
        };

        var lpt1 = A("LPT-001", "Latitude 5440", AssetCategory.Laptop, "Dell", "Ruang Keuangan", AssetStatus.InUse, AssetCondition.Good, "Rina Kusuma", "2024-02-14");
        var lpt2 = A("LPT-002", "MacBook Air M2", AssetCategory.Laptop, "Apple", "Divisi Desain", AssetStatus.InUse, AssetCondition.Good, "Dimas Prakoso", "2023-09-05");
        var lpt3 = A("LPT-003", "ThinkPad E14 Gen 2", AssetCategory.Laptop, "Lenovo", "Gudang IT", AssetStatus.Retired, AssetCondition.Poor, null, "2020-06-20", "Baterai tidak menahan daya, menunggu proses penghapusan aset.");
        var rtr1 = A("RTR-001", "RB4011iGS+", AssetCategory.Router, "MikroTik", "Ruang Server", AssetStatus.InUse, AssetCondition.Good, null, "2023-01-18");
        var rtr2 = A("RTR-002", "Archer AX55", AssetCategory.Router, "TP-Link", "Lantai 2", AssetStatus.UnderMaintenance, AssetCondition.Poor, null, "2022-11-02");
        var prn1 = A("PRN-001", "EcoTank L3250", AssetCategory.Printer, "Epson", "Administrasi", AssetStatus.InUse, AssetCondition.Fair, null, "2022-07-11");
        var prn2 = A("PRN-002", "LaserJet Pro M404dn", AssetCategory.Printer, "HP", "Kepegawaian", AssetStatus.UnderMaintenance, AssetCondition.Fair, null, "2021-10-29");
        var mon1 = A("MON-001", "P2422H 24\"", AssetCategory.Monitor, "Dell", "Ruang Keuangan", AssetStatus.InUse, AssetCondition.Good, "Rina Kusuma", "2024-02-14");
        var mon2 = A("MON-002", "27UL500 27\"", AssetCategory.Monitor, "LG", "Gudang IT", AssetStatus.Available, AssetCondition.Good, null, "2023-05-30");
        var srv1 = A("SRV-001", "PowerEdge R250", AssetCategory.Server, "Dell", "Ruang Server", AssetStatus.InUse, AssetCondition.Good, null, "2023-03-08");
        db.Assets.AddRange(lpt1, lpt2, lpt3, rtr1, rtr2, prn1, prn2, mon1, mon2, srv1);

        Ticket T(Asset a, User u, string title, string desc, TicketPriority p, TicketStatus s, int daysAgo) => new()
        {
            Asset = a, ReportedBy = u, Title = title, Description = desc, Priority = p, Status = s,
            CreatedAt = DateTime.UtcNow.AddDays(-daysAgo), UpdatedAt = DateTime.UtcNow.AddDays(-Math.Max(0, daysAgo - 1))
        };

        db.Tickets.AddRange(
            T(prn2, staff, "Kertas sering macet", "Printer menarik dua lembar sekaligus lalu macet di bagian roller, terjadi setiap kali cetak lebih dari 10 halaman.", TicketPriority.High, TicketStatus.InProgress, 3),
            T(rtr2, staff, "WiFi lantai 2 putus-putus", "Sinyal hilang setiap 15-20 menit dan baru kembali setelah router dinyalakan ulang.", TicketPriority.High, TicketStatus.InProgress, 5),
            T(lpt1, staff, "Baterai cepat habis", "Baterai turun dari 100% ke 20% dalam kurang dari dua jam pemakaian ringan.", TicketPriority.Medium, TicketStatus.Open, 1),
            T(mon1, staff, "Layar berkedip", "Layar berkedip saat kabel HDMI tersentuh. Sudah diganti kabel dan masalah hilang.", TicketPriority.Low, TicketStatus.Resolved, 12),
            T(lpt2, admin, "Perlu update macOS", "Perangkat masih di versi lama dan belum menerima patch keamanan terbaru.", TicketPriority.Medium, TicketStatus.Open, 2)
        );

        db.SaveChanges();
    }
}
