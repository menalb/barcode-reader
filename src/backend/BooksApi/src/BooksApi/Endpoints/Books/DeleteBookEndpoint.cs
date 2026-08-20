using BooksApi.Infrastructure;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class DeleteBookRequest
{
    public string Id { get; set; } = string.Empty;
}

public class DeleteBookEndpoint(IBookQuery query, IBookCommand command)
    : Endpoint<DeleteBookRequest>
{
    public override void Configure()
    {
        Delete("/books/{id}");
        Policies(AuthorizationPolicies.AdminOnly);
        Summary(s => s.Summary = "Delete a book by Id");
    }

    public override async Task HandleAsync(DeleteBookRequest req, CancellationToken ct)
    {
        var book = await query.GetById(req.Id);
        if (book is null)
        {
            await HttpContext.Response.SendProblemAsync(
                404, "Not Found", $"Book '{req.Id}' was not found.", ct);
            return;
        }

        await command.DeleteBook(req.Id);
        await HttpContext.Response.SendNoContentAsync(ct);
    }
}
