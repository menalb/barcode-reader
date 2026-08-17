using BooksApi.Models.Book;
using FastEndpoints;
using FluentValidation;

namespace BooksApi.Endpoints.Validators;

public class UpdateBookValidator : Validator<UpdateBookRequest>
{
    public UpdateBookValidator()
    {
        RuleFor(r => r.Title).NotEmpty().WithMessage("Title is required.");
        RuleFor(r => r.ISBN).NotEmpty().WithMessage("ISBN is required.");
    }
}
