using Amazon.Lambda.AspNetCoreServer.Hosting;
using BooksApi.Gateways;
using BooksApi.Infrastructure;
using BooksApi.Services;
using FastEndpoints;
using FastEndpoints.Swagger;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using ProblemDetails = Microsoft.AspNetCore.Mvc.ProblemDetails;
using Microsoft.Extensions.Options;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAWSLambdaHosting(LambdaEventSource.HttpApi);

// Database
var dbSettings = new DbSettings
{
    ConnectionString = Environment.GetEnvironmentVariable("MONGODB_URI")
                       ?? builder.Configuration["DbSettings:ConnectionString"]
                       ?? throw new InvalidOperationException("MONGODB_URI not configured"),
    DatabaseName = builder.Configuration["DbSettings:DatabaseName"] ?? "BooksDb",
    CollectionName = builder.Configuration["DbSettings:CollectionName"] ?? "books"
};
builder.Services.AddSingleton(dbSettings);
builder.Services.AddSingleton<IMongoClient>(_ => new MongoClient(dbSettings.ConnectionString));

// Embedder — singleton: loads the ONNX model once, thread-safe for concurrent reads
builder.Services.AddSingleton<LocalEmbedder>();

// Google Books API
builder.Services.Configure<GoogleApiConfig>(builder.Configuration.GetSection("GoogleAPI"));
builder.Services.AddHttpClient("GoogleBooks", (sp, client) =>
{
    var cfg = sp.GetRequiredService<IOptions<GoogleApiConfig>>().Value;
    client.BaseAddress = new Uri(cfg.BaseUrl);
});

// Application services
builder.Services.AddScoped<IBookQuery, BookQueryDb>();
builder.Services.AddScoped<IBookCommand, BookCommandDb>();
builder.Services.AddScoped<IEmbeddingService, EmbeddingService>();
builder.Services.AddScoped<BookService>();

// Auth — infrastructure wired, no endpoints require it yet (all use AllowAnonymous)
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = builder.Configuration["Auth:Authority"];
        options.Audience = builder.Configuration["Auth:Audience"];
    });
builder.Services.AddAuthorization();

// CORS — origins from config; falls back to any origin when list is empty (dev/test)
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
{
    if (allowedOrigins.Length > 0)
        p.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
    else
        p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
}));

builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();

builder.Services.AddFastEndpoints();
builder.Services.SwaggerDocument(o => o.DocumentSettings = s =>
{
    s.Title = "Books API";
    s.Version = "v1";
});

var app = builder.Build();

app.UseExceptionHandler(exceptionApp => exceptionApp.Run(async context =>
{
    context.Response.StatusCode = 500;
    context.Response.ContentType = "application/problem+json";
    await context.Response.WriteAsJsonAsync(new ProblemDetails
    {
        Status = 500,
        Title = "Internal Server Error",
        Detail = "An unexpected error occurred. Please try again later."
    });
}));

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseFastEndpoints();
app.MapHealthChecks("/health");

if (app.Environment.IsDevelopment())
    app.UseSwaggerGen();

app.Run();
