using BooksApi.Models.Book;
using BooksApi.Services;

namespace BooksApi.Tests.Fakes;

public class BookCommandFake : IBookCommand
{
    private readonly List<BookEntity> _stored = [];

    public IReadOnlyList<BookEntity> StoredBooks => _stored;
    public List<string> DeletedIds { get; } = [];

    public Task<BookEntity> StoreBook(StoreNewBookRequest request)
    {
        var entity = new BookEntity
        {
            Id = "fake-id-123",
            Title = request.Title,
            SubTitle = request.SubTitle,
            ISBN = request.ISBN,
            Description = request.Description,
            Language = request.Language,
            Authors = request.Authors,
            Categories = request.Categories,
        };
        _stored.Add(entity);
        return Task.FromResult(entity);
    }

    public Task<BookEntity> UpdateBook(UpdateBookRequest request)
    {
        var entity = new BookEntity
        {
            Id = request.Id,
            Title = request.Title,
            SubTitle = request.SubTitle,
            ISBN = request.ISBN,
            Description = request.Description,
            Language = request.Language,
            Authors = request.Authors,
            Categories = request.Categories,
        };
        return Task.FromResult(entity);
    }

    public Task DeleteBook(string id)
    {
        DeletedIds.Add(id);
        return Task.CompletedTask;
    }
}
