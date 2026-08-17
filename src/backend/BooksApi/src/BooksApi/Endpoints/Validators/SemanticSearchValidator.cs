using BooksApi.Endpoints.SemanticSearch;
using FastEndpoints;
using FluentValidation;

namespace BooksApi.Endpoints.Validators;

public class SemanticSearchValidator : Validator<SemanticSearchRequest>
{
    public SemanticSearchValidator()
    {
        RuleFor(r => r.Query).NotEmpty().WithMessage("Query is required.");
        RuleFor(r => r.Limit).InclusiveBetween(1, 50).WithMessage("Limit must be between 1 and 50.");
    }
}
