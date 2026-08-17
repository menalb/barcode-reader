using BooksApi.Models.Book;
using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.Books;

public class UpdateBookEndpoint(BookService service, IBookQuery query) : Endpoint<UpdateBookRequest>
{
    public override void Configure()
    {
        Put("/book");
        AllowAnonymous();
        Summary(s => s.Summary = "Update an existing book by Id");
    }

    public override async Task HandleAsync(UpdateBookRequest req, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(req.Id))
        {
            await HttpContext.Response.SendStatusCodeAsync(400, ct);
            return;
        }

        var existing = await query.GetById(req.Id);
        if (existing is null)
        {
            await HttpContext.Response.SendNotFoundAsync(ct);
            return;
        }

        await service.Update(req, ct);
        await HttpContext.Response.SendNoContentAsync(ct);
    }
}
