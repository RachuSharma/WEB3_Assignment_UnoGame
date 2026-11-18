import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import GameView from './views/GameView'
import SetupView from './views/SetupView'

// The game and player are part of the address, so a refreshed page asks the server again
function GameRoute() {
  const { id = '', player = '' } = useParams()
  // A new game address starts a new game screen and subscription
  return <GameView key={`${id}/${player}`} id={id} player={player} />
}

function Shell() {
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <div className="app-shell">
      <header>
        <Link className="brand" to="/">
          UNO
        </Link>
        {location.pathname !== '/' && <button onClick={() => navigate('/')}>New game</button>}
      </header>
      <main>
        <Routes>
          <Route path="/" element={<SetupView />} />
          <Route path="/game/:id/:player" element={<GameRoute />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
