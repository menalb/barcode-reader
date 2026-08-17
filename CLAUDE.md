# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A book cataloguing app that scans barcodes (ISBN) to look up book metadata via the Google Books API and store them in MongoDB. It has two separate frontend implementations and one shared backend.

## Repository layout

```
src/
  blazor/BookBarcodeReader/   # Original solution (Blazor WASM + hosted API)
    BookBarcodeReader/
      Server/                 # ASP.NET Core 8 Web API + Blazor WASM host
      Client/                 # Blazor WebAssembly frontend
      Shared/                 # Shared models (DTOs, entities)
    BookBarcodeReader.Server.Tests/  # xUnit tests (Bogus for fakes)
    Embeddings.CA/            # One-shot CLI: bulk-generates vector embeddings → MongoDB
  backend/BooksApi/           # New standalone Lambda API (active development)
    src/BooksApi/             # ASP.NET Core 10 + FastEndpoints, targets AWS Lambda
  backend/BooksList/          # Legacy Lambda project (single GET /books endpoint, .NET 6)
  app/reader-app/             # Older React/TypeScript frontend (largely superseded)
```

## Commands

### BooksApi (new Lambda API — primary target)

Working directory: `src/backend/BooksApi`

```bash
dotnet build BooksApi.sln
dotnet run --project src/BooksApi    # Swagger UI at http://localhost:{port}/swagger
dotnet lambda package                # Build Lambda zip (requires: dotnet tool install -g Amazon.Lambda.Tools)
```

Secrets for local dev (never in appsettings):

```bash
cd src/BooksApi
dotnet user-secrets set "DbSettings:ConnectionString" "mongodb+srv://..."
dotnet user-secrets set "GoogleAPI:ApiKey" "AIza..."
```

User Secrets ID: `5ae206cb-2829-483e-8051-e5ddb3b75531`

### Blazor solution (legacy, not under active development)

Working directory: `src/blazor/BookBarcodeReader`

```bash
dotnet build BookBarcodeReader.sln
dotnet run --project BookBarcodeReader/Server/BookBarcodeReader.Server.csproj
dotnet test BookBarcodeReader.sln
dotnet test --filter "FullyQualifiedName~<TestMethodName>"   # single test
dotnet run --project Embeddings.CA/Embeddings.CA.csproj      # bulk embed all books
```

### React app

Working directory: `src/app/reader-app`

```bash
yarn start    # dev server on localhost:3000
yarn test     # Jest watch mode
```

## Architecture

### Data flow (Blazor app)

1. **Barcode scan** — `BarcodeReaderComponent.razor` captures camera input via JavaScript interop (`Client/JSLib/`). The barcode value is passed up to `AddBook.razor`.
2. **ISBN lookup** — `AddBook.razor` calls `GET /BarcodeLookup?barcode=...` → `BarcodeLookupController` → Google Books API → returns `BarcodeLookupResult[]`.
3. **Store book** — User confirms; `AddBook.razor` posts to `POST /book` → `BookCommandController` → `BookService` → `IBookCommand`/`BookCommandDb` → MongoDB `books` collection.
4. **Semantic search** — `SearchPage.razor` calls `GET /semanticsearch?query=...` → `SemanticSearchController` → MongoDB Atlas Vector Search on `books-vector` collection using `SmartComponents.LocalEmbeddings`.

### Backend layers (Server project)

- **Controllers/** — thin HTTP handlers; delegate to `BookService` or hit MongoDB directly (`SemanticSearchController`).
- **Book/** — domain layer: `BookService` enforces deduplication by ISBN; `IBookQuery`/`IBookCommand` interfaces for testability.
- **Gateways/** — `BookQueryDb`/`BookCommandDb` implement the interfaces against MongoDB.
- **Infrastructure/** — `DbSettings` (bound from config: `ConnectionString`, `DatabaseName`, `CollectionName`).

### Configuration

Server uses `appsettings.json` / `appsettings.Development.json` / User Secrets (ID: `474e983c-44ea-44e1-b4d0-438b9bf3064a`):

```json
{
  "DbSettings": {
    "ConnectionString": "...",
    "DatabaseName": "BooksDb",
    "CollectionName": "books"
  },
  "GoogleAPI": {
    "ApiKey": "...",
    "BaseUrl": "https://www.googleapis.com/"
  }
}
```

CORS is configured to allow `http://localhost:3000` (React dev server).

### Semantic search / embeddings

`Embeddings.CA` is a one-shot CLI that:
1. Reads all books from the `books` MongoDB collection.
2. Embeds title + subtitle + categories + description using `SmartComponents.LocalEmbeddings`.
3. Writes vectors to the `books-vector` collection.

`SemanticSearchController` runs an Atlas Vector Search query against `books-vector` using index name `books_vector_index`.

### Testing

Tests use in-memory fakes (`BookCommandFake`, `BookQueryFake`) — no real database required. `Bogus` library generates test data.

## Known issues and planned work

### Semantic search — current rough edges

- **`SemanticSearchController` creates a new `MongoClient` per request.** `MongoClient` should be a singleton; the controller should receive `DbSettings` via injection and reuse a shared client (as `BookQueryDb`/`BookCommandDb` do).
- **`SearchPage.razor` result display is minimal** — renders plain text fields with no layout. The `SeamnticSearchResult` DTO carries title, subtitle, authors, and description but the UI doesn't use them properly.
- **Typo in `SeamnticSearchResult`** — the class name and filename both misspell "Semantic". Fix before it propagates further.
- **`Embeddings.CA` has a hardcoded empty connection string** (`new MongoClient("")`) — must be replaced with a real connection string before use.

### Planned: chat interface

The next major feature is a chat UI over the book catalogue. Intended shape:

- **`Chat.razor`** (Client) — message-thread UI where the user asks questions about their books.
- **`ChatController`** (Server) — receives a question, runs semantic search to retrieve relevant books as context, then calls an LLM (Claude API) with that context to generate a grounded answer.
- **`ChatMessage` DTO** (Shared) — request/response model for the chat endpoint.
