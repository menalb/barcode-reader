using BooksApi.Infrastructure;
using BooksApi.Models.Book;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;

namespace BooksApi.Services;

// Shared by the /books/search endpoint and the chat agent's searchBooks tool, so both
// retrieval paths run the exact same embedding + Atlas Vector Search query.
public class SemanticSearchService(IMongoClient mongoClient, DbSettings dbSettings, LocalEmbedder embedder)
    : ISemanticSearchService
{
    public async Task<IReadOnlyList<SemanticSearchResult>> Search(string query, int limit, CancellationToken ct)
    {
        var collection = mongoClient
            .GetDatabase(dbSettings.DatabaseName)
            .GetCollection<BookEntity>(dbSettings.CollectionName);

        var target = embedder.Embed(query);
        var options = new VectorSearchOptions<BookEntity>
        {
            IndexName = "books_vector_index",
            NumberOfCandidates = 150
        };

        var matches = await collection
            .Aggregate()
            .VectorSearch(m => m.Embeddings, target.Values, limit, options)
            .Project<BookEntity>(Builders<BookEntity>.Projection.Exclude(f => f.Embeddings))
            .ToListAsync(ct);

        return matches.Select(b => new SemanticSearchResult
        {
            Id = b.Id,
            Title = b.Title,
            SubTitle = b.SubTitle,
            Description = b.Description,
            Authors = b.Authors?.Select(a => a.Name).ToArray(),
            Categories = b.Categories?.Select(c => c.Name).ToArray()
        }).ToList();
    }
}
