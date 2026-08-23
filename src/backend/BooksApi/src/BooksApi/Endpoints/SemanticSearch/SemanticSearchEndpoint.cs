using BooksApi.Services;
using FastEndpoints;

namespace BooksApi.Endpoints.SemanticSearch;

public class SemanticSearchRequest
{
    public string Query { get; set; } = string.Empty;
    public int Limit { get; set; } = 10;
}

public class SemanticSearchEndpoint(ISemanticSearchService search) : Endpoint<SemanticSearchRequest>
{
    public override void Configure()
    {
        Get("/books/search");
        Summary(s => s.Summary = "Semantic vector search over books using local embeddings");
    }

    public override async Task HandleAsync(SemanticSearchRequest req, CancellationToken ct)
    {
        var results = await search.Search(req.Query, req.Limit, ct);
        await HttpContext.Response.SendOkAsync(results, null, ct);
    }
}
