using BooksApi.Infrastructure;
using BooksApi.Models;
using BooksApi.Models.Book;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;

namespace BooksApi.Services;

public interface IEmbeddingService
{
    Task UpsertAsync(BookEntity book, CancellationToken ct = default);
    Task DeleteAsync(string bookId, CancellationToken ct = default);
}

public class EmbeddingService(IMongoClient mongoClient, DbSettings dbSettings, LocalEmbedder embedder) : IEmbeddingService
{
    private const string VectorCollection = "books-vector";

    public async Task UpsertAsync(BookEntity book, CancellationToken ct = default)
    {
        var input = BuildInput(book);
        var vector = embedder.Embed(input).Values.ToArray();

        var authors = book.Authors?.Select(a => a.Name).ToArray() ?? [];
        var categories = book.Categories?.Select(c => c.Name).ToArray() ?? [];
        var record = new BookVector(book.Id, book.Title, book.SubTitle, authors, categories, book.Description, vector);

        var collection = GetCollection();
        var filter = Builders<BookVector>.Filter.Eq(v => v.Id, book.Id);
        await collection.ReplaceOneAsync(filter, record, new ReplaceOptions { IsUpsert = true }, ct);
    }

    public async Task DeleteAsync(string bookId, CancellationToken ct = default)
    {
        var collection = GetCollection();
        var filter = Builders<BookVector>.Filter.Eq(v => v.Id, bookId);
        await collection.DeleteOneAsync(filter, ct);
    }

    private IMongoCollection<BookVector> GetCollection() =>
        mongoClient.GetDatabase(dbSettings.DatabaseName).GetCollection<BookVector>(VectorCollection);

    private static string BuildInput(BookEntity book)
    {
        var categories = book.Categories is not null
            ? string.Join(", ", book.Categories.Select(c => c.Name))
            : string.Empty;

        return $"Title: {book.Title} ### Subtitle: {book.SubTitle} ### Categories: {categories} ### Description: {book.Description}";
    }
}
