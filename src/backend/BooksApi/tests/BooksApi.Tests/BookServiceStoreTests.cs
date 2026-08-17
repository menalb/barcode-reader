using Bogus;
using BooksApi.Models.Book;
using BooksApi.Services;
using BooksApi.Tests.Fakes;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace BooksApi.Tests;

public class BookServiceStoreTests
{
    private readonly BookQueryFake _query = new();
    private readonly BookCommandFake _command = new();
    private readonly EmbeddingServiceFake _embeddings = new();
    private readonly BookService _service;

    public BookServiceStoreTests()
    {
        _service = new BookService(_query, _command, _embeddings, NullLogger<BookService>.Instance);
    }

    [Fact]
    public async Task Store_NewIsbn_ReturnsSuccess()
    {
        var req = BuildRequest();

        var result = await _service.Store(req);

        Assert.IsType<SuccessfulStoreBookResult>(result);
        Assert.Contains(_command.StoredBooks, b => b.ISBN == req.ISBN);
    }

    [Fact]
    public async Task Store_NewIsbn_BookHasId()
    {
        var req = BuildRequest();

        var result = await _service.Store(req);

        var success = Assert.IsType<SuccessfulStoreBookResult>(result);
        Assert.NotEmpty(success.Book.Id);
    }

    [Fact]
    public async Task Store_NewIsbn_GeneratesEmbedding()
    {
        var req = BuildRequest();

        await _service.Store(req);

        Assert.Single(_embeddings.UpsertedBooks);
    }

    [Fact]
    public async Task Store_DuplicateIsbn_ReturnsConflict()
    {
        var isbn = new Faker().Commerce.Ean13();
        _query.Add(new BookEntity { Id = "existing-id", ISBN = isbn, Title = "Existing" });
        var req = BuildRequest(isbn);

        var result = await _service.Store(req);

        Assert.IsType<ISBNAlreadyStoredStoreBookResult>(result);
    }

    [Fact]
    public async Task Store_DuplicateIsbn_DoesNotStoreOrEmbed()
    {
        var isbn = new Faker().Commerce.Ean13();
        _query.Add(new BookEntity { Id = "existing-id", ISBN = isbn, Title = "Existing" });
        var req = BuildRequest(isbn);

        await _service.Store(req);

        Assert.Empty(_command.StoredBooks);
        Assert.Empty(_embeddings.UpsertedBooks);
    }

    private static StoreNewBookRequest BuildRequest(string? isbn = null) =>
        new Faker<StoreNewBookRequest>()
            .StrictMode(false)
            .RuleFor(r => r.ISBN, f => isbn ?? f.Commerce.Ean13())
            .RuleFor(r => r.Title, f => f.Random.AlphaNumeric(10))
            .RuleFor(r => r.Description, f => f.Lorem.Sentence())
            .RuleFor(r => r.Language, _ => "en")
            .Generate();
}
