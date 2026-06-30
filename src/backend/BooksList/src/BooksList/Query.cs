using MongoDB.Driver;

namespace BooksList;

public interface IBooksQuery
{
    Task<IEnumerable<BookEntity>> GetAll();
}

public class BooksQueryDb : IBooksQuery
{
    private readonly IMongoCollection<BookEntity> _books;

    public BooksQueryDb(DbSettings dbSettings) =>
             _books = new MongoClient(dbSettings.ConnectionString)
                 .GetDatabase(dbSettings.DatabaseName)
                 .GetCollection<BookEntity>(dbSettings.CollectionName);  

    public async Task<IEnumerable<BookEntity>> GetAll() =>
            await _books.Find(Builders<BookEntity>.Filter.Empty).SortBy(book => book.Title).ToListAsync();    

}