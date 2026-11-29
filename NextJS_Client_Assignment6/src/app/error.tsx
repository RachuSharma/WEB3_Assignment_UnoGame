'use client'

// Error pages must be client components. Shown when the page cannot be rendered,
// for example because the game server is not running
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="panel setup">
      <h1>Something went wrong</h1>
      <p className="muted">
        Could not reach the game server. Make sure it is running on port 4000, then try again.
      </p>
      <button className="primary" onClick={reset}>
        Try again
      </button>
    </section>
  )
}
