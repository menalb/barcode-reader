using BooksApi.Infrastructure;
using FastEndpoints;
using Microsoft.AspNetCore.Authorization;

namespace BooksApi.Endpoints.Me;

public class MeResponse
{
    public bool IsAdmin { get; set; }
}

public class MeEndpoint(IAuthorizationService authService) : EndpointWithoutRequest<MeResponse>
{
    public override void Configure()
    {
        Get("/me");
        Summary(s => s.Summary = "Returns whether the current authenticated user is an admin");
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var result = await authService.AuthorizeAsync(User, AuthorizationPolicies.AdminOnly);
        await HttpContext.Response.SendOkAsync(new MeResponse { IsAdmin = result.Succeeded }, null, ct);
    }
}
