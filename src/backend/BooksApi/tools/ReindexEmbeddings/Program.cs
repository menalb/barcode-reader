using System.Diagnostics;
using BooksApi.Infrastructure;
using BooksApi.Models.Book;
using BooksApi.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;

var builder = Host.CreateApplicationBuilder(args);
builder.Configuration.AddUserSecrets("5ae206cb-2829-483e-8051-e5ddb3b75531");

var onlyMissing = args.Contains("--only-missing");

var dbSettings = new DbSettings
{
    ConnectionString = builder.Configuration["DbSettings:ConnectionString"]
                       ?? throw new InvalidOperationException("DbSettings:ConnectionString not configured"),
    DatabaseName = builder.Configuration["DbSettings:DatabaseName"] ?? "BooksDb",
    CollectionName = builder.Configuration["DbSettings:CollectionName"] ?? "books"
};

var mongoClient = new MongoClient(dbSettings.ConnectionString);
using var embedder = new LocalEmbedder();
var embeddingService = new EmbeddingService(mongoClient, dbSettings, embedder);

var books = mongoClient.GetDatabase(dbSettings.DatabaseName).GetCollection<BookEntity>(dbSettings.CollectionName);

var filter = onlyMissing
    ? Builders<BookEntity>.Filter.Eq(b => b.Embeddings, null)
    : FilterDefinition<BookEntity>.Empty;

var toReindex = await books.Find(filter).ToListAsync();
Console.WriteLine($"Reindexing {toReindex.Count} book(s){(onlyMissing ? " missing an embedding" : "")}...");

var stopwatch = Stopwatch.StartNew();
var succeeded = 0;
var failed = 0;

foreach (var book in toReindex)
{
    try
    {
        await embeddingService.UpsertAsync(book);
        succeeded++;
        Console.WriteLine($"  ok    {book.ISBN}  {book.Title}");
    }
    catch (Exception ex)
    {
        failed++;
        Console.WriteLine($"  FAIL  {book.ISBN}  {book.Title}  -  {ex.Message}");
    }
}

stopwatch.Stop();
Console.WriteLine($"Done in {stopwatch.Elapsed}. Succeeded: {succeeded}, Failed: {failed}.");
