using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class GetAllBooksEndpoint(IBookQuery query) : EndpointWithoutRequest
{
    public override void Configure()
    {
        Get("/books");
        AllowAnonymous();
        Summary(s => s.Summary = "Get all books sorted by title");
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var books = await query.GetAll();
        await HttpContext.Response.SendOkAsync(books, null, ct);
    }
}
