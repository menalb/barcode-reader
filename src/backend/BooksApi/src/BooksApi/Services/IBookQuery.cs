using BooksApi.Models.Book;

namespace BooksApi.Services;

public interface IBookQuery
{
    Task<IEnumerable<BookEntity>> GetAll(int page = 1, int pageSize = 20);
    Task<IEnumerable<BookEntity>> GetByTitle(string title);
    Task<BookEntity?> GetByIsbn(string isbn);
    Task<BookEntity?> GetById(string id);
}
