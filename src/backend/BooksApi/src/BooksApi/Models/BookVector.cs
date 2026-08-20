using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BooksApi.Models;

[BsonIgnoreExtraElements]
public record BookVector(
    [property: BsonId]
    [property: BsonRepresentation(BsonType.ObjectId)]
    string Id,
    string Title,
    string? SubTitle,
    string[] Authors,
    string[]? Categories,
    string? Description,
    float[] Embeddings);
