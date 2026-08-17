using BooksApi.Models.Book;

namespace BooksApi.Services;

public abstract class StoreBookResult { }

public class SuccessfulStoreBookResult(BookEntity storedBook) : StoreBookResult
{
    public BookEntity Book { get; } = storedBook;
}

public class SuccessfulUpdateBookResult : StoreBookResult { }

public class ISBNAlreadyStoredStoreBookResult : StoreBookResult { }
