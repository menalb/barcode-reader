using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BooksApi.Models.Book;

public abstract class BookBaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string? SubTitle { get; set; }
    public string? Description { get; set; }
    public string? Link { get; set; }
    public string Language { get; set; } = string.Empty;
    public string? PublishedDate { get; set; }
    public string ISBN { get; set; } = string.Empty;
    public string? Publisher { get; set; }
    public IEnumerable<AuthorInfo>? Authors { get; set; }
    public IEnumerable<CategoryInfo>? Categories { get; set; }
    public IEnumerable<BookIdentifier>? Identifiers { get; set; }
    public BookImages? Images { get; set; }
}

public class BookEntity : BookBaseEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [System.Text.Json.Serialization.JsonIgnore]
    [BsonIgnoreIfNull]
    public float[]? Embeddings { get; set; }
}

public class BookImages
{
    public string? Thumbnail { get; set; }
    public string? SmallThumbnail { get; set; }
}

public class BookIdentifier
{
    public string Type { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}

public abstract class BaseInfo
{
    public string Name { get; set; } = string.Empty;
}

public class AuthorInfo : BaseInfo { }
public class CategoryInfo : BaseInfo { }
