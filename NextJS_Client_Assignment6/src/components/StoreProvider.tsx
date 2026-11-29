'use client'

import { useState, type ReactNode } from 'react'
import { Provider } from 'react-redux'
import { showGame } from '../game/unoGame'
import type { GameState } from '../game/types'
import { makeStore } from '../store'

type Props = {
  children: ReactNode
  // The game a server component loaded, with the player it was loaded for
  initialGame?: { state: GameState; player: string }
}

// Each page gets its own Redux store, created once per page load. When the server
// renders the page, the store starts from the game the server loaded; the browser
// receives the same data as a prop, so both render the same HTML and hydration matches
export default function StoreProvider({ children, initialGame }: Props) {
  const [store] = useState(() => {
    const store = makeStore()
    if (initialGame)
      store.dispatch(showGame(initialGame.state.id, initialGame.player, initialGame.state))
    return store
  })
  return <Provider store={store}>{children}</Provider>
}
