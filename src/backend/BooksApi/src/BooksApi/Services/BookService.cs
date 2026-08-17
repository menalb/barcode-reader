using BooksApi.Models.Book;

namespace BooksApi.Services;

public class BookService(IBookQuery query, IBookCommand command, IEmbeddingService embeddings)
{
    public async Task<StoreBookResult> Store(StoreNewBookRequest book, CancellationToken ct = default)
    {
        if (await query.GetByIsbn(book.ISBN) != null)
            return new ISBNAlreadyStoredStoreBookResult();

        var stored = await command.StoreBook(book);
        await embeddings.UpsertAsync(stored, ct);
        return new SuccessfulStoreBookResult(stored);
    }

    public async Task<StoreBookResult> Update(UpdateBookRequest book, CancellationToken ct = default)
    {
        var updated = await command.UpdateBook(book);
        await embeddings.UpsertAsync(updated, ct);
        return new SuccessfulUpdateBookResult();
    }
}
