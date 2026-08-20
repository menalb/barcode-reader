using BooksApi.Infrastructure;
using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class UpdateBookEndpoint(BookService service, IBookQuery query) : Endpoint<UpdateBookRequest>
{
    public override void Configure()
    {
        Put("/books/{id}");
        Policies(AuthorizationPolicies.AdminOnly);
        Summary(s => s.Summary = "Update an existing book by Id");
    }

    public override async Task HandleAsync(UpdateBookRequest req, CancellationToken ct)
    {
        var existing = await query.GetById(req.Id);
        if (existing is null)
        {
            await HttpContext.Response.SendProblemAsync(
                404, "Not Found", $"Book '{req.Id}' was not found.", ct);
            return;
        }

        await service.Update(req, ct);
        await HttpContext.Response.SendNoContentAsync(ct);
    }
}
