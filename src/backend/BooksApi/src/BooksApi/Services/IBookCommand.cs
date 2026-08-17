using BooksApi.Models.Book;

namespace BooksApi.Services;

public interface IBookCommand
{
    Task<BookEntity> StoreBook(StoreNewBookRequest book);
    Task<BookEntity> UpdateBook(UpdateBookRequest book);
    Task DeleteBook(string id);
}
