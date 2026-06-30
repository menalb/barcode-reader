// See https://aka.ms/new-console-template for more information
using BookBarcodeReader.Shared.Book;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;


string ParseCategories(IEnumerable<CategoryInfo> categories)
{
    if (categories is null)
    {
        return "";
    }
    return string.Join(',', categories.Select(c => c.Name));
}

async Task CheckQuery(IMongoCollection<BookVector> booksVectorsCollection)
{

    using var embedder = new LocalEmbedder();
    var target = embedder.Embed("artificial intelligence");
    var options = new VectorSearchOptions<BookVector>()
    {
        IndexName = "vector_index",
        NumberOfCandidates = 150
    };

    var agg = booksVectorsCollection
        .Aggregate().VectorSearch(m => m.Embeddings, target.Values, limit: 5, options);
    var result = await agg.ToListAsync();
    result.ForEach(r =>
    {
        Console.WriteLine(r.ToString());
    });
}

var conn = new MongoClient("mongodb+srv://menalb:YynpogLe6gdra36V@cluster0.kntfciy.mongodb.net/?retryWrites=true&w=majority");
var booksCollection = conn.GetDatabase("BooksDb").GetCollection<BookBarcodeReader.Shared.Book.BookEntity>("books");

var booksVectorsCollection = conn.GetDatabase("BooksDb").GetCollection<BookVector>("books-vector");

await booksVectorsCollection.DeleteManyAsync(x => true);

var books = await booksCollection.Find(b => true).ToListAsync();

using var embedder = new LocalEmbedder();

var embedded = books.Select(b => (book: b, embed: embedder.Embed($"Title: {b.Title} ### Subtitle: {b.SubTitle} ### Categories: {ParseCategories(b.Categories)} ### Description: {b.Description}")));

var target = embedder.Embed("artificial intelligence");

var similar = LocalEmbedder.FindClosest(target, embedded, 5);

var vectors = embedded.Select(b =>
new BookVector(
    b.book.Id,
    b.book.Title,
    b.book.SubTitle,
    b.book.Authors.Select(a => a.Name).ToArray() ?? new string[] { },
    b.book.Description,
    b.embed.Values.ToArray())
);

await booksVectorsCollection.InsertManyAsync(vectors);

Console.WriteLine(string.Join(", ", similar.Select(x => x.Title)));