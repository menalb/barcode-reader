import '@copilotkit/react-ui/styles.css'
import { CopilotKit, useCopilotAction } from '@copilotkit/react-core'
import { CopilotChat } from '@copilotkit/react-ui'
import { getAccessToken } from '../../auth/authToken'
import { BookResultCard } from '../search/BookResultCard'
import type { SemanticSearchResult } from '../../api/types'

const RUNTIME_URL = import.meta.env.VITE_CHAT_RUNTIME_URL ?? ''

function parseSearchResults(result: unknown): SemanticSearchResult[] {
  const parsed = typeof result === 'string' ? JSON.parse(result) : result
  return Array.isArray(parsed) ? (parsed as SemanticSearchResult[]) : []
}

function SearchBooksRenderer({ status, result }: { status: string; result: unknown }) {
  if (status !== 'complete') {
    return <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Searching your catalogue…</p>
  }

  const books = parseSearchResults(result)
  if (books.length === 0) {
    return <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">No matching books found.</p>
  }

  return (
    <div className="grid gap-3 py-2 sm:grid-cols-2">
      {books.map((book, index) => (
        <BookResultCard key={book.id} book={book} rank={index + 1} />
      ))}
    </div>
  )
}

function ChatPanel() {
  // Renders the chat agent's searchBooks tool calls as real book cards instead of raw JSON —
  // the tool itself is defined server-side in BooksApi, this only supplies the presentation.
  useCopilotAction({
    name: 'searchBooks',
    // Marks this as render-only: the tool itself runs server-side, so there's no client
    // handler — without this, useCopilotAction's config validation rejects the action.
    available: 'disabled',
    render: ({ status, result }) => <SearchBooksRenderer status={status} result={result} />,
  })

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 pb-10 pt-10">
      <div className="flex flex-1 flex-col overflow-hidden rounded-sm border border-surface-raised bg-surface">
        <CopilotChat
          className="book-chat min-h-0 flex-1"
          instructions="Help the user find and discover books in their catalogue."
          labels={{
            title: 'Book chat',
            initial: 'Ask me to find books on a topic, or ask what you should read next.',
          }}
        />
      </div>
    </main>
  )
}

export function ChatPage() {
  return (
    <CopilotKit runtimeUrl={RUNTIME_URL} headers={() => ({ Authorization: `Bearer ${getAccessToken() ?? ''}` })}>
      <ChatPanel />
    </CopilotKit>
  )
}
