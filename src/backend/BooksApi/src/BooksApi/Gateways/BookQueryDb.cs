using BooksApi.Infrastructure;
using BooksApi.Models.Book;
using BooksApi.Services;
using MongoDB.Driver;

namespace BooksApi.Gateways;

public class BookQueryDb(IMongoClient mongoClient, DbSettings dbSettings) : IBookQuery
{
    private readonly IMongoCollection<BookEntity> _books =
        mongoClient.GetDatabase(dbSettings.DatabaseName)
                   .GetCollection<BookEntity>(dbSettings.CollectionName);

    public async Task<IEnumerable<BookEntity>> GetAll(int page = 1, int pageSize = 20) =>
        await _books.Find(Builders<BookEntity>.Filter.Empty)
            .SortBy(b => b.Title)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

    public async Task<BookEntity?> GetById(string id) =>
        await _books.Find(b => b.Id == id).SingleOrDefaultAsync();

    public async Task<BookEntity?> GetByIsbn(string isbn) =>
        await _books.Find(b => b.ISBN == isbn).FirstOrDefaultAsync();

    public async Task<IEnumerable<BookEntity>> GetByTitle(string title) =>
        await _books.Find(b => b.Title.Contains(title, StringComparison.InvariantCultureIgnoreCase)).ToListAsync();
}
