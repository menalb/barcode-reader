using Amazon.Lambda.AspNetCoreServer.Hosting;
using BooksApi.Gateways;
using BooksApi.Infrastructure;
using BooksApi.Services;
using FastEndpoints;
using FastEndpoints.Swagger;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using ProblemDetails = Microsoft.AspNetCore.Mvc.ProblemDetails;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MongoDB.Driver;
using SmartComponents.LocalEmbeddings;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAWSLambdaHosting(LambdaEventSource.HttpApi);

// Production secrets (Mongo connection string, Google API key) come from SSM Parameter
// Store SecureString values, not CloudFormation parameters or Lambda env vars — SSM_PATH
// is set by serverless.template.yml; local dev has no SSM_PATH and falls back to user-secrets.
var ssmPath = Environment.GetEnvironmentVariable("SSM_PATH");
if (!string.IsNullOrEmpty(ssmPath))
{
    builder.Configuration.AddSystemsManager(ssmPath);
}

// Database
var dbSettings = new DbSettings
{
    ConnectionString = builder.Configuration["DbSettings:ConnectionString"]
                       ?? throw new InvalidOperationException("DbSettings:ConnectionString not configured"),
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

// Auth — validates Cognito access tokens. Cognito access tokens carry no "aud" claim
// (only ID tokens do, and ID tokens must never be accepted by an API), so audience
// validation is done manually against the "client_id" claim instead.
var cognitoClientId = builder.Configuration["Auth:ClientId"];
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Keep raw JWT claim types (e.g. "sub") instead of ASP.NET Core's default
        // ClaimTypes remapping, so RequireClaim("sub", ...) below matches the token as-is.
        options.MapInboundClaims = false;
        options.Authority = builder.Configuration["Auth:Authority"];
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false
        };
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = context =>
            {
                var tokenUse = context.Principal?.FindFirstValue("token_use");
                var clientId = context.Principal?.FindFirstValue("client_id");
                if (tokenUse != "access" || clientId != cognitoClientId)
                {
                    context.Fail("Token is not a valid Cognito access token for this client.");
                }
                return Task.CompletedTask;
            }
        };
    });

// Admin allow-list: Cognito `sub` values permitted to add/edit/delete books. Not secret —
// a Cognito sub isn't a credential — so it lives in plain config, not user-secrets/SSM.
var adminUserIds = (builder.Configuration["Auth:AdminUserIds"] ?? string.Empty)
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

builder.Services.AddAuthorization(options =>
    options.AddPolicy(AuthorizationPolicies.AdminOnly, policy => policy.RequireClaim("sub", adminUserIds)));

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
