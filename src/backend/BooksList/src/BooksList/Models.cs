using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BooksList;

public record BookEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string SubTitle { get; set; } = "";
    public string Description { get; set; } = "";
    public string Link { get; set; } = "";
    public string Language { get; set; } = "";
    public string PublishedDate { get; set; } = "";
    public string ISBN { get; set; } = "";
    public string Publisher { get; set; } = "";
    public IEnumerable<AuthorInfo> Authors { get; set; } = new List<AuthorInfo>();
    public IEnumerable<CategoryInfo> Categories { get; set; } = new List<CategoryInfo>();
    public IEnumerable<BookIdentifier> Identifiers { get; set; } = new List<BookIdentifier>();
    public BookImages Images { get; set; } = new("", "");
}

public record BookImages(string Thumbnail, string SmallThumbnail);

public record BookIdentifier(string Type, string Value);

public abstract record BaseInfo(string Name);

public record AuthorInfo(string Name) : BaseInfo(Name);

public record CategoryInfo(string Name) : BaseInfo(Name);