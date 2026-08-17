using Microsoft.AspNetCore.Mvc;

namespace BooksApi.Endpoints;

public static class HttpResponseProblemExtensions
{
    public static Task SendProblemAsync(
        this HttpResponse response, int status, string title, string detail, CancellationToken ct = default)
    {
        response.StatusCode = status;
        response.ContentType = "application/problem+json";
        return response.WriteAsJsonAsync(
            new ProblemDetails { Status = status, Title = title, Detail = detail }, ct);
    }
}
