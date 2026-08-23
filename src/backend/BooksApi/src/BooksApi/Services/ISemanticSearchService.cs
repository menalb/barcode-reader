using BooksApi.Models.Book;

namespace BooksApi.Services;

public interface ISemanticSearchService
{
    Task<IReadOnlyList<SemanticSearchResult>> Search(string query, int limit, CancellationToken ct);
}
