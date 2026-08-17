using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class StoreBookEndpoint(BookService service) : Endpoint<StoreNewBookRequest>
{
    public override void Configure()
    {
        Post("/book");
        AllowAnonymous();
        Summary(s => s.Summary = "Store a new book; returns 409 if ISBN already exists");
    }

    public override async Task HandleAsync(StoreNewBookRequest req, CancellationToken ct)
    {
        var result = await service.Store(req, ct);

        switch (result)
        {
            case SuccessfulStoreBookResult ok:
                await HttpContext.Response.SendAsync(ok.Book, 201, null, ct);
                break;
            case ISBNAlreadyStoredStoreBookResult:
                await HttpContext.Response.SendStatusCodeAsync(409, ct);
                break;
            default:
                await HttpContext.Response.SendStatusCodeAsync(500, ct);
                break;
        }
    }
}
