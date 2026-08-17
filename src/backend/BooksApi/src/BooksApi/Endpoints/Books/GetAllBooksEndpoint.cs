using BooksApi.Models;
using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class GetBooksRequest
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class GetAllBooksEndpoint(IBookQuery query) : Endpoint<GetBooksRequest>
{
    public override void Configure()
    {
        Get("/books");
        AllowAnonymous();
        Summary(s => s.Summary = "Get books sorted by title, paginated");
    }

    public override async Task HandleAsync(GetBooksRequest req, CancellationToken ct)
    {
        var books = await query.GetAll(req.Page, req.PageSize);
        await HttpContext.Response.SendOkAsync(
            new PagedResult<BookEntity>(books, req.Page, req.PageSize), null, ct);
    }
}
