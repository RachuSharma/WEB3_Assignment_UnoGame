import Link from 'next/link'

// Shown when the address points to a game that does not exist or that the player is not in
export default function NotFound() {
  return (
    <section className="panel setup">
      <h1>Game not found</h1>
      <p className="muted">
        The game does not exist, or you are not playing in it. Games only last while the server
        is running.
      </p>
      <Link className="button-link primary" href="/">
        Back to setup
      </Link>
    </section>
  )
}
