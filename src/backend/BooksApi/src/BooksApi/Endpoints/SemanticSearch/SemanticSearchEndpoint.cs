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
    public int Limit { get; set; } = 10;
}

public class SemanticSearchEndpoint(IMongoClient mongoClient, DbSettings dbSettings, LocalEmbedder embedder)
    : Endpoint<SemanticSearchRequest>
{
    public override void Configure()
    {
        Get("/books/search");
        Summary(s => s.Summary = "Semantic vector search over books using local embeddings");
    }

    public override async Task HandleAsync(SemanticSearchRequest req, CancellationToken ct)
    {
        var collection = mongoClient
            .GetDatabase(dbSettings.DatabaseName)
            .GetCollection<BookEntity>(dbSettings.CollectionName);

        var target = embedder.Embed(req.Query);
        var options = new VectorSearchOptions<BookEntity>
        {
            IndexName = "books_vector_index",
            NumberOfCandidates = 150
        };

        var matches = await collection
            .Aggregate()
            .VectorSearch(m => m.Embeddings, target.Values, req.Limit, options)
            .Project<BookEntity>(Builders<BookEntity>.Projection.Exclude(f => f.Embeddings))
            .ToListAsync(ct);

        var results = matches.Select(b => new SemanticSearchResult
        {
            Id = b.Id,
            Title = b.Title,
            SubTitle = b.SubTitle,
            Description = b.Description,
            Authors = b.Authors?.Select(a => a.Name).ToArray(),
            Categories = b.Categories?.Select(c => c.Name).ToArray()
        }).ToList();

        await HttpContext.Response.SendOkAsync(results, null, ct);
    }
}
