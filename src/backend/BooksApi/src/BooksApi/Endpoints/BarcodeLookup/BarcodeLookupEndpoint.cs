using System.Text.Json;
using BooksApi.Infrastructure;
using BooksApi.Models;
using BooksApi.Models.Book;
using FastEndpoints;
using Microsoft.Extensions.Options;

namespace BooksApi.Endpoints.BarcodeLookup;

public class BarcodeLookupRequest
{
    public string Barcode { get; set; } = string.Empty;
}

public class BarcodeLookupEndpoint(
    IHttpClientFactory httpClientFactory,
    IOptions<GoogleApiConfig> apiConfig)
    : Endpoint<BarcodeLookupRequest>
{
    public override void Configure()
    {
        Get("/barcodelookup");
        AllowAnonymous();
        Summary(s => s.Summary = "Look up a book by ISBN barcode via Google Books API");
    }

    public override async Task HandleAsync(BarcodeLookupRequest req, CancellationToken ct)
    {
        var cfg = apiConfig.Value;
        var client = httpClientFactory.CreateClient("GoogleBooks");
        var response = await client.GetAsync($"books/v1/volumes?q=isbn={req.Barcode}&key={cfg.ApiKey}", ct);

        if (!response.IsSuccessStatusCode)
        {
            await HttpContext.Response.SendOkAsync(Enumerable.Empty<BarcodeLookupResult>(), null, ct);
            return;
        }

        var json = await response.Content.ReadAsStringAsync(ct);
        var gResult = JsonSerializer.Deserialize<GoogleApiResponse>(json);
        var books = ParseResult(gResult);

        await HttpContext.Response.SendOkAsync(books, null, ct);
    }

    private IEnumerable<BarcodeLookupResult> ParseResult(GoogleApiResponse? result) =>
        result?.Items?.Select(item => new BarcodeLookupResult
        {
            Id = item.Id,
            Title = item.VolumeInfo.Title,
            Description = item.VolumeInfo.Description,
            Link = item.SelfLink,
            ISBN = ParseISBN(ParseIdentifiers(item.VolumeInfo.IndustryIdentifiers)),
            Images = ParseImage(item.VolumeInfo.Images),
            PublishedDate = item.VolumeInfo.PublishedDate,
            Identifiers = ParseIdentifiers(item.VolumeInfo.IndustryIdentifiers),
            SubTitle = item.VolumeInfo.SubTitle,
            Publisher = item.VolumeInfo.Publisher,
            Language = item.VolumeInfo.Language ?? string.Empty,
            Categories = item.VolumeInfo.Categories?.Select(c => new CategoryInfo { Name = c }),
            Authors = item.VolumeInfo.Authors?.Select(a => new AuthorInfo { Name = a }),
        }) ?? Enumerable.Empty<BarcodeLookupResult>();

    private static string ParseISBN(IEnumerable<BookIdentifier>? identifiers)
    {
        var isbn13 = identifiers?.FirstOrDefault(id => id.Type == "ISBN_13");
        return isbn13?.Value ?? identifiers?.FirstOrDefault()?.Value ?? string.Empty;
    }

    private static BookImages? ParseImage(GoogleApiResponse.ImageLinks? image) =>
        image is not null
            ? new BookImages { SmallThumbnail = image.SmallThumbnail, Thumbnail = image.Thumbnail }
            : null;

    private static IEnumerable<BookIdentifier> ParseIdentifiers(
        IEnumerable<GoogleApiResponse.IndustryIdentifiers>? identifiers) =>
        identifiers?.Select(i => new BookIdentifier { Type = i.Type, Value = i.Identifier })
        ?? Enumerable.Empty<BookIdentifier>();
}
