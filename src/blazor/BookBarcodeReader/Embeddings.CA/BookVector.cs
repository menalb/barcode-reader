// See https://aka.ms/new-console-template for more information
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

[BsonIgnoreExtraElements]
internal record BookVector([property: BsonId][property: BsonRepresentation(BsonType.ObjectId)] string Id, string Title, string SubTitle, string[] Authors, string Description, float[] Embeddings);
