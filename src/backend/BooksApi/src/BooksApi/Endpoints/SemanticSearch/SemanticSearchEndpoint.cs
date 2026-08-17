using BooksApi.Infrastructure;
using BooksApi.Models;
using BooksApi.Models.Book;
using FastEndpoints;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;

namespace BooksApi.Endpoints.SemanticSearch;

public class SemanticSearchRequest
{
    public string Query { get; set; } = string.Empty;
}

public class SemanticSearchEndpoint(IMongoClient mongoClient, DbSettings dbSettings)
    : Endpoint<SemanticSearchRequest>
{
    public override void Configure()
    {
        Get("/semanticsearch");
        AllowAnonymous();
        Summary(s => s.Summary = "Semantic vector search over books using local embeddings");
    }

    public override async Task HandleAsync(SemanticSearchRequest req, CancellationToken ct)
    {
        var collection = mongoClient
            .GetDatabase(dbSettings.DatabaseName)
            .GetCollection<BookVector>("books-vector");

        using var embedder = new LocalEmbedder();
        var target = embedder.Embed(req.Query);
        var options = new VectorSearchOptions<BookVector>
        {
            IndexName = "books_vector_index",
            NumberOfCandidates = 150
        };

        var results = await collection
            .Aggregate()
            .VectorSearch(m => m.Embeddings, target.Values, 5, options)
            .Project(Builders<BookVector>.Projection.Expression(f => new SemanticSearchResult
            {
                Id = f.Id,
                Description = f.Description,
                Title = f.Title,
                SubTitle = f.SubTitle,
                Authors = f.Authors
            }))
            .ToListAsync(ct);

        await HttpContext.Response.SendOkAsync(results, null, ct);
    }
}
