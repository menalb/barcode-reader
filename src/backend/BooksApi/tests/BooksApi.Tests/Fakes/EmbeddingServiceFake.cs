using BooksApi.Models.Book;
using BooksApi.Services;

namespace BooksApi.Tests.Fakes;

public class EmbeddingServiceFake : IEmbeddingService
{
    public List<BookEntity> UpsertedBooks { get; } = [];
    public List<string> DeletedIds { get; } = [];

    public Task UpsertAsync(BookEntity book, CancellationToken ct = default)
    {
        UpsertedBooks.Add(book);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(string bookId, CancellationToken ct = default)
    {
        DeletedIds.Add(bookId);
        return Task.CompletedTask;
    }
}
