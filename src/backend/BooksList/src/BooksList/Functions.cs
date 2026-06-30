using Amazon.Lambda.Core;
using Amazon.Lambda.Annotations;
using Amazon.Lambda.Annotations.APIGateway;

[assembly: LambdaSerializer(typeof(Amazon.Lambda.Serialization.SystemTextJson.DefaultLambdaJsonSerializer))]

namespace BooksList;

/// <summary>
/// A collection of sample Lambda functions that provide a REST api for dealing with your books
/// </summary>
public class Functions
{
    private readonly IBooksQuery _booksQuery;
   
    public Functions(IBooksQuery booksQuery)
    {
        _booksQuery = booksQuery;
    }
    
    [LambdaFunction]
    [HttpApi(LambdaHttpMethod.Get, "/books")]
    public async Task<List<BookEntity>> GetBooks(ILambdaContext context)
    {
        context.Logger.LogInformation(nameof(GetBooks));

        var books = await _booksQuery.GetAll();
        return books.ToList();
    }
}
