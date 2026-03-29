using Entities.Models;
using praca_dyplomowa.Server.Data;

namespace praca_dyplomowa.Server.Services;

public class BindingService(ApplicationDbContext db)
{
    private readonly ApplicationDbContext _db = db;

    public async Task AddAsync(ContributionBinding bind)
    {
        await _db.Bindings.AddAsync(bind);
        await _db.SaveChangesAsync();
    }
}
