using BooksApi.Endpoints.Books;
using FastEndpoints;
using FluentValidation;

namespace BooksApi.Endpoints.Validators;

public class GetBooksValidator : Validator<GetBooksRequest>
{
    public GetBooksValidator()
    {
        RuleFor(r => r.Page).GreaterThanOrEqualTo(1).WithMessage("Page must be 1 or greater.");
        RuleFor(r => r.PageSize).InclusiveBetween(1, 100).WithMessage("PageSize must be between 1 and 100.");
    }
}
