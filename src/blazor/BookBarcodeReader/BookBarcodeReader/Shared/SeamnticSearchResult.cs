namespace BookBarcodeReader.Shared;

public class SeamnticSearchResult
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string SubTitle { get; set; }
    public string Description { get; set; }
    public string[] Authors { get; set; }
}