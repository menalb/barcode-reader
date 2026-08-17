using BooksApi.Models.Book;
using Microsoft.Extensions.Logging;

namespace BooksApi.Services;

public class BookService(
    IBookQuery query,
    IBookCommand command,
    IEmbeddingService embeddings,
    ILogger<BookService> logger)
{
    public async Task<StoreBookResult> Store(StoreNewBookRequest book, CancellationToken ct = default)
    {
        if (await query.GetByIsbn(book.ISBN) != null)
        {
            logger.LogWarning("Duplicate ISBN rejected: {Isbn}", book.ISBN);
            return new ISBNAlreadyStoredStoreBookResult();
        }

        var stored = await command.StoreBook(book);
        await embeddings.UpsertAsync(stored, ct);
        logger.LogInformation("Book stored: {Isbn} ({Id})", stored.ISBN, stored.Id);
        return new SuccessfulStoreBookResult(stored);
    }

    public async Task<StoreBookResult> Update(UpdateBookRequest book, CancellationToken ct = default)
    {
        var updated = await command.UpdateBook(book);
        await embeddings.UpsertAsync(updated, ct);
        logger.LogInformation("Book updated: {Id}", updated.Id);
        return new SuccessfulUpdateBookResult();
    }
}
