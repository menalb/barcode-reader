using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;

namespace BooksApi.Services.Chat;

// Builds the AG-UI-hosted chat agent: one tool (searchBooks) wrapping the same semantic
// search used by GET /books/search, plus instructions covering the two supported behaviors
// (embellished result summaries, single-book recommendations).
public static class BookChatAgentFactory
{
    private const string Instructions = """
        You are a helpful assistant for a personal book catalogue app.
        Always call the searchBooks tool before answering a question about finding, browsing,
        or recommending books — never invent books that aren't in the results.

        - If the user is browsing or searching (e.g. "find books about X"), call searchBooks
          and write a short, well-written summary of the matching books.
        - If the user is asking for a recommendation (e.g. "what should I read"), call
          searchBooks and then pick exactly ONE specific book from the results, explaining why
          it fits what they asked for.

        If searchBooks returns no results, say so plainly instead of guessing.
        """;

    public static AIAgent Create(IChatClient chatClient, ISemanticSearchService search)
    {
        var searchBooksTool = AIFunctionFactory.Create(
            (string query, int? limit, CancellationToken ct) => search.Search(query, limit ?? 5, ct),
            name: "searchBooks",
            description: "Semantic search over the user's book catalogue. Returns the closest-matching books for a natural-language query.");

        return chatClient.AsAIAgent(
            instructions: Instructions,
            name: "BookChatAgent",
            description: "Answers questions about the user's book catalogue using semantic search.",
            tools: [searchBooksTool]);
    }
}
