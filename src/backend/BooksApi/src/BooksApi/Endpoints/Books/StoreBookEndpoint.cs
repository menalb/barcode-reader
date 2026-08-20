using BooksApi.Infrastructure;
using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class StoreBookEndpoint(BookService service) : Endpoint<StoreNewBookRequest>
{
    public override void Configure()
    {
        Post("/books");
        Policies(AuthorizationPolicies.AdminOnly);
        Summary(s => s.Summary = "Store a new book; returns 409 if ISBN already exists");
    }

    public override async Task HandleAsync(StoreNewBookRequest req, CancellationToken ct)
    {
        var result = await service.Store(req, ct);

        switch (result)
        {
            case SuccessfulStoreBookResult ok:
                HttpContext.Response.Headers.Location = $"/books/{ok.Book.Id}";
                await HttpContext.Response.SendAsync(ok.Book, 201, null, ct);
                break;
            case ISBNAlreadyStoredStoreBookResult:
                await HttpContext.Response.SendProblemAsync(
                    409, "Conflict", $"A book with ISBN '{req.ISBN}' already exists.", ct);
                break;
            default:
                await HttpContext.Response.SendProblemAsync(
                    500, "Internal Server Error", "An unexpected error occurred while storing the book.", ct);
                break;
        }
    }
}
