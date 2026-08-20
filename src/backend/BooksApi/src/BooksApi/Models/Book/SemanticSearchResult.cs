namespace BooksApi.Models.Book;

public class SemanticSearchResult
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? SubTitle { get; set; }
    public string? Description { get; set; }
    public string[]? Authors { get; set; }
    public string[]? Categories { get; set; }
}
