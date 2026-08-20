using BooksApi.Infrastructure;
using BooksApi.Models;
using BooksApi.Models.Book;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;

namespace BooksApi.Services;

public interface IEmbeddingService
{
    Task UpsertAsync(BookEntity book, CancellationToken ct = default);
}

public class EmbeddingService(IMongoClient mongoClient, DbSettings dbSettings, LocalEmbedder embedder) : IEmbeddingService
{
    public async Task UpsertAsync(BookEntity book, CancellationToken ct = default)
    {
        var input = BuildInput(book);
        var vector = embedder.Embed(input).Values.ToArray();

        var collection = mongoClient.GetDatabase(dbSettings.DatabaseName)
            .GetCollection<BookEntity>(dbSettings.CollectionName);

        var filter = Builders<BookEntity>.Filter.Eq(b => b.Id, book.Id);
        var update = Builders<BookEntity>.Update.Set(b => b.Embeddings, vector);
        await collection.UpdateOneAsync(filter, update, cancellationToken: ct);
    }

    private static string BuildInput(BookEntity book)
    {
        var authors = book.Authors is not null
            ? string.Join(", ", book.Authors.Select(a => a.Name))
            : string.Empty;
        var categories = book.Categories is not null
            ? string.Join(", ", book.Categories.Select(c => c.Name))
            : string.Empty;

        return $"Title: {book.Title} ### Subtitle: {book.SubTitle} ### Authors: {authors} ### Categories: {categories} ### Description: {book.Description}";
    }
}
