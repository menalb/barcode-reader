using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class GetBookByIdRequest
{
    public string Id { get; set; } = string.Empty;
}

public class GetBookByIdEndpoint(IBookQuery query) : Endpoint<GetBookByIdRequest>
{
    public override void Configure()
    {
        Get("/books/{id}");
        AllowAnonymous();
        Summary(s => s.Summary = "Get a single book by MongoDB ObjectId");
    }

    public override async Task HandleAsync(GetBookByIdRequest req, CancellationToken ct)
    {
        var book = await query.GetById(req.Id);
        if (book is null)
        {
            await HttpContext.Response.SendProblemAsync(
                404, "Not Found", $"Book '{req.Id}' was not found.", ct);
            return;
        }
        await HttpContext.Response.SendOkAsync(book, null, ct);
    }
}
