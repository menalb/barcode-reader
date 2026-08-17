using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

using BookBarcodeReader.Shared;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartComponents.LocalEmbeddings;
using BookBarcodeReader.Server.Infrastructure;

namespace BookBarcodeReader.Server.Controllers;

[ApiController]
[Route("[controller]")]
public class SemanticSearchController(DbSettings dbSettings) : ControllerBase
{
    [HttpGet]
    public async Task<IEnumerable<SeamnticSearchResult>> Get(string query)
    {
        var client = new MongoClient(dbSettings.ConnectionString);

        var vectorsCollection = client.GetDatabase(dbSettings.DatabaseName).GetCollection<BookVector>("books-vector");

        using var embedder = new LocalEmbedder();
        var target = embedder.Embed(query);
        var options = new VectorSearchOptions<BookVector>()
        {
            IndexName = "books_vector_index",
            NumberOfCandidates = 150
        };

        var agg = vectorsCollection.Aggregate().VectorSearch(m => m.Embeddings, target.Values, 5, options);
        var result = await agg.Project(Builders<BookVector>.Projection.Expression(f => new SeamnticSearchResult
        {
            Id = f.Id,
            Description = f.Description,
            Title = f.Title,
            SubTitle = f.SubTitle,
            Authors = f.Authors
        })).ToListAsync();

        return result;
    }
}

[BsonIgnoreExtraElements]
public record BookVector([property: BsonId][property: BsonRepresentation(BsonType.ObjectId)] string Id, string Title, string SubTitle, string[] Authors, string Description, float[] Embeddings);
