using Amazon.Lambda.AspNetCoreServer.Hosting;
using BooksApi.Gateways;
using BooksApi.Infrastructure;
using BooksApi.Services;
using FastEndpoints;
using FastEndpoints.Swagger;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAWSLambdaHosting(LambdaEventSource.HttpApi);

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

builder.Services.Configure<GoogleApiConfig>(builder.Configuration.GetSection("GoogleAPI"));
builder.Services.AddHttpClient("GoogleBooks", (sp, client) =>
{
    var cfg = sp.GetRequiredService<IOptions<GoogleApiConfig>>().Value;
    client.BaseAddress = new Uri(cfg.BaseUrl);
});

builder.Services.AddScoped<IBookQuery, BookQueryDb>();
builder.Services.AddScoped<IBookCommand, BookCommandDb>();
builder.Services.AddScoped<IEmbeddingService, EmbeddingService>();
builder.Services.AddScoped<BookService>();

builder.Services.AddProblemDetails();
builder.Services.AddFastEndpoints();
builder.Services.SwaggerDocument(o => o.DocumentSettings = s =>
{
    s.Title = "Books API";
    s.Version = "v1";
});

builder.Services.AddCors(o => o.AddDefaultPolicy(
    p => p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseCors();
app.UseFastEndpoints();

if (app.Environment.IsDevelopment())
    app.UseSwaggerGen();

app.Run();
