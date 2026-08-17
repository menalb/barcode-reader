namespace BooksApi.Models;

public record PagedResult<T>(IEnumerable<T> Data, int Page, int PageSize);
