using BooksApi.Models.Book;
using BooksApi.Services;

namespace BooksApi.Tests.Fakes;

public class BookQueryFake : IBookQuery
{
    private readonly List<BookEntity> _books = [];

    public void Add(BookEntity book) => _books.Add(book);

    public Task<IEnumerable<BookEntity>> GetAll(int page = 1, int pageSize = 20) =>
        Task.FromResult<IEnumerable<BookEntity>>(_books.Skip((page - 1) * pageSize).Take(pageSize));

    public Task<IEnumerable<BookEntity>> GetByTitle(string title) =>
        Task.FromResult(_books.Where(b => b.Title.Equals(title, StringComparison.OrdinalIgnoreCase)));

    public Task<BookEntity?> GetByIsbn(string isbn) =>
        Task.FromResult(_books.FirstOrDefault(b => b.ISBN.Equals(isbn, StringComparison.OrdinalIgnoreCase)));

    public Task<BookEntity?> GetById(string id) =>
        Task.FromResult(_books.FirstOrDefault(b => b.Id == id));
}
