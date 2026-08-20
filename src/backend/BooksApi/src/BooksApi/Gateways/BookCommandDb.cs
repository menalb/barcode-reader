using BooksApi.Infrastructure;
using BooksApi.Models.Book;
using BooksApi.Services;
using MongoDB.Driver;

namespace BooksApi.Gateways;

public class BookCommandDb(IMongoClient mongoClient, DbSettings dbSettings) : IBookCommand
{
    private readonly IMongoCollection<BookEntity> _books =
        mongoClient.GetDatabase(dbSettings.DatabaseName)
                   .GetCollection<BookEntity>(dbSettings.CollectionName);

    public async Task<BookEntity> StoreBook(StoreNewBookRequest request)
    {
        var book = MapRequest(request);
        await _books.InsertOneAsync(book);
        return book;
    }

    public async Task<BookEntity> UpdateBook(UpdateBookRequest request)
    {
        var book = MapRequest(request);
        book.Id = request.Id;

        book.Embeddings = await _books
            .Find(f => f.Id == book.Id)
            .Project(f => f.Embeddings)
            .FirstOrDefaultAsync();

        await _books.ReplaceOneAsync(f => f.Id == book.Id, book);
        return book;
    }

    public Task DeleteBook(string id) =>
        _books.DeleteOneAsync(f => f.Id == id);

    private static BookEntity MapRequest(BookBaseEntity request) => new()
    {
        Title = request.Title,
        SubTitle = request.SubTitle,
        Description = request.Description,
        Identifiers = request.Identifiers,
        Images = request.Images,
        Language = request.Language,
        Link = request.Link,
        PublishedDate = request.PublishedDate,
        ISBN = request.ISBN,
        Authors = request.Authors,
        Categories = request.Categories,
        Publisher = request.Publisher,
    };
}
