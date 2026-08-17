using Bogus;
using BooksApi.Models.Book;
using BooksApi.Services;
using BooksApi.Tests.Fakes;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace BooksApi.Tests;

public class BookServiceUpdateTests
{
    private readonly BookQueryFake _query = new();
    private readonly BookCommandFake _command = new();
    private readonly EmbeddingServiceFake _embeddings = new();
    private readonly BookService _service;

    public BookServiceUpdateTests()
    {
        _service = new BookService(_query, _command, _embeddings, NullLogger<BookService>.Instance);
    }

    [Fact]
    public async Task Update_ExistingBook_ReturnsSuccess()
    {
        var req = BuildRequest();

        var result = await _service.Update(req);

        Assert.IsType<SuccessfulUpdateBookResult>(result);
    }

    [Fact]
    public async Task Update_ExistingBook_GeneratesEmbedding()
    {
        var req = BuildRequest();

        await _service.Update(req);

        Assert.Single(_embeddings.UpsertedBooks);
        Assert.Equal(req.Id, _embeddings.UpsertedBooks[0].Id);
    }

    private static UpdateBookRequest BuildRequest() =>
        new Faker<UpdateBookRequest>()
            .StrictMode(false)
            .RuleFor(r => r.Id, f => f.Random.AlphaNumeric(24))
            .RuleFor(r => r.ISBN, f => f.Commerce.Ean13())
            .RuleFor(r => r.Title, f => f.Random.AlphaNumeric(10))
            .RuleFor(r => r.Description, f => f.Lorem.Sentence())
            .RuleFor(r => r.Language, _ => "en")
            .Generate();
}
