namespace BooksApi.Infrastructure;

public class BedrockConfig
{
    // A Bedrock model id, e.g. a cheap Qwen model such as "qwen.qwen3-32b-v1:0" — confirm the
    // exact id/region availability, and Converse API tool-use support, against the current
    // Bedrock model catalog before deploying.
    public string ModelId { get; set; } = string.Empty;
}
