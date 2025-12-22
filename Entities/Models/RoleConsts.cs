using Microsoft.AspNetCore.Identity;

namespace Entities.Models;

public static class RoleConsts
{
    public static readonly Guid AdminRoleGuid = new("cd85e9cc-a5af-4fe5-ba97-5fe4ed50ef93");
    public static readonly Guid UserRoleGuid = new("a9404606-aa58-4745-8b46-68de7468a3ea");
    //public static readonly Guid GuestRoleGuid = new("044ef31a-295f-474b-88a7-060655fea31d");

    public static readonly IdentityRole<Guid> AdminRole = new()
    {
        Id = AdminRoleGuid,
        Name = "Admin",
        NormalizedName = "ADMIN"
    };
    public static readonly IdentityRole<Guid> UserRole = new()
    {
        Id = UserRoleGuid,
        Name = "User",
        NormalizedName = "USER"
    };
    //public static readonly IdentityRole<Guid> GuestRole = new()
    //{
    //    Id = GuestRoleGuid,
    //    Name = "Guest",
    //    NormalizedName = "GUEST"
    //};
}
