using BooksApi.Models.Book;

namespace BooksApi.Services;

public class BookService(IBookQuery query, IBookCommand command)
{
    public async Task<StoreBookResult> Store(StoreNewBookRequest book)
    {
        if (await query.GetByIsbn(book.ISBN) == null)
        {
            var stored = await command.StoreBook(book);
            return new SuccessfulStoreBookResult(stored);
        }
        return new ISBNAlreadyStoredStoreBookResult();
    }

    public async Task<StoreBookResult> Update(UpdateBookRequest book)
    {
        await command.UpdateBook(book);
        return new SuccessfulUpdateBookResult();
    }
}
