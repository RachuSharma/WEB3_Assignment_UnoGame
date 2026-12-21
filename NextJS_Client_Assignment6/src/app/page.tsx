import SetupForm from '../components/SetupForm'
import StoreProvider from '../components/StoreProvider'

// Static page (SSG): it uses no request data, so Next.js renders it once at build time.
// The open games are left to the client component, because a list built at
// build time would be out of date as soon as anyone creates or joins a game
export default function SetupPage() {
  return (
    <section className="panel setup" aria-labelledby="setup-title">
      <h1 id="setup-title">Let&apos;s play UNO</h1>
      <p>Play one round of UNO against 1-3 other players.</p>
      <StoreProvider>
        <SetupForm />
      </StoreProvider>
    </section>
  )
}
