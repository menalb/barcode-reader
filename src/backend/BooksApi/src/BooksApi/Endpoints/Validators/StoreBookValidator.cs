using BooksApi.Models.Book;
using FastEndpoints;
using FluentValidation;

namespace BooksApi.Endpoints.Validators;

public class StoreBookValidator : Validator<StoreNewBookRequest>
{
    public StoreBookValidator()
    {
        RuleFor(r => r.Title).NotEmpty().WithMessage("Title is required.");
        RuleFor(r => r.ISBN).NotEmpty().WithMessage("ISBN is required.");
    }
}
