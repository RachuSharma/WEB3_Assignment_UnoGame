import { defer, merge } from 'rxjs'
import { isWild, type Color } from '../../../FunctionalModel_Assignment4/src/model/card'
import type { AppThunk, RootState } from '../store'
import { cardsActions } from '../store/cardsSlice'
import { currentPlayerActions } from '../store/currentPlayerSlice'
import { discardPileActions } from '../store/discardPileSlice'
import { ongoingGameActions } from '../store/ongoingGameSlice'
import { pendingGamesActions } from '../store/pendingGamesSlice'
import { playerHandsActions } from '../store/playerHandsSlice'
import { uiActions } from '../store/uiSlice'
import type { GameState } from './types'
import * as uno from './unoClient'

// Redux version of Assignment 3's useUnoGame: thunks for the actions,
// selectors for derived values, and RxJS for the messages from the server

// Selectors. The server decides which cards are legal, so the client has no rule logic
export const selectMyTurn =
  (id: string, player: string) =>
  (state: RootState): boolean =>
    state.ongoingGame.game?.id === id &&
    !state.ongoingGame.game.winner &&
    state.currentPlayer.currentPlayer === player &&
    !state.ui.busy

// Say UNO before playing down to one card, or late until someone catches you
export const selectCanSayUno =
  (id: string, player: string) =>
  (state: RootState): boolean => {
    const game = state.ongoingGame.game
    const handSize = state.cards.cards.length
    return (
      game?.id === id &&
      !game.pending &&
      !game.winner &&
      !state.ui.busy &&
      ((selectMyTurn(id, player)(state) && handSize === 2) || handSize === 1)
    )
  }

// The server sends complete snapshots; notifications and mutation results may
// arrive out of order, so only the newest one reaches the store.
// Also used to fill a new store with the game the server component loaded
export const showGame =
  (id: string, player: string, state: GameState): AppThunk =>
  (dispatch, getState) => {
    if (state.id !== id) return
    const shown = getState().ongoingGame.game
    if (shown && shown.id === id && shown.version > state.version) return
    dispatch(
      ongoingGameActions.set({
        id: state.id,
        version: state.version,
        pending: state.pending,
        numberOfPlayers: state.numberOfPlayers,
        direction: state.direction,
        drawPileSize: state.drawPileSize,
        winner: state.winner,
        events: state.events,
      }),
    )
    dispatch(playerHandsActions.update(state.players))
    dispatch(currentPlayerActions.set(state.playerInTurn))
    dispatch(discardPileActions.set({ topCard: state.discardTop, currentColor: state.currentColor }))
    dispatch(cardsActions.set({ cards: state.hand, playable: state.playable }))
    if (state.playerInTurn !== player) dispatch(uiActions.setPendingWild(null))
  }

// Follows one game in the browser (called from useEffect). Returns a function that stops
// following it. The page was rendered with the game as it was on the server; merge
// subscribes to the updates first and then loads the game again, so no change made
// since the server rendered the page is missed
export const watchGame =
  (id: string, player: string): AppThunk<() => void> =>
  (dispatch) => {
    dispatch(uiActions.reset())
    const subscription = merge(
      uno.gameUpdates$(id, player),
      defer(() => uno.game(id, player)),
    ).subscribe({
      next: (state) => dispatch(showGame(id, player, state)),
      error: (cause) => dispatch(uiActions.setError(uno.errorMessage(cause))),
    })
    return () => subscription.unsubscribe()
  }

// Keeps the list of games waiting for players up to date on the setup screen
export const watchPendingGames = (): AppThunk<() => void> => (dispatch) => {
  const subscription = merge(
    uno.pendingGames$(),
    defer(() => uno.pending_games()),
  ).subscribe({
    next: (games) => dispatch(pendingGamesActions.update(games)),
    error: (cause) => console.error('Pending games subscription error:', cause),
  })
  return () => subscription.unsubscribe()
}

// Runs one action against the server, showing busy and errors
const run =
  (action: () => Promise<void>): AppThunk<Promise<void>> =>
  async (dispatch) => {
    dispatch(uiActions.startAction())
    try {
      await action()
    } catch (cause) {
      dispatch(uiActions.setError(uno.errorMessage(cause)))
    } finally {
      dispatch(uiActions.endAction())
    }
  }

const play =
  (id: string, player: string, index: number, color?: Color): AppThunk<Promise<void>> =>
  (dispatch) => {
    dispatch(uiActions.setPendingWild(null))
    return dispatch(
      run(async () => {
        dispatch(showGame(id, player, await uno.play_card(id, player, index, color)))
      }),
    )
  }

// Wild cards wait for a colour choice before they are played
export const chooseCard =
  (id: string, player: string, index: number): AppThunk =>
  (dispatch, getState) => {
    const state = getState()
    if (!selectMyTurn(id, player)(state) || !state.cards.playable.includes(index)) return
    const card = state.cards.cards[index]
    if (card && isWild(card)) {
      dispatch(uiActions.setPendingWild(index))
      return
    }
    dispatch(play(id, player, index))
  }

export const chooseColor =
  (id: string, player: string, color: Color): AppThunk =>
  (dispatch, getState) => {
    const index = getState().ui.pendingWild
    if (index !== null) dispatch(play(id, player, index, color))
  }

export const cancelColor = (): AppThunk => (dispatch) => {
  dispatch(uiActions.setPendingWild(null))
}

export const draw =
  (id: string, player: string): AppThunk =>
  (dispatch, getState) => {
    const state = getState()
    if (!selectMyTurn(id, player)(state) || state.ui.pendingWild !== null) return
    dispatch(
      run(async () => {
        dispatch(showGame(id, player, await uno.draw_card(id, player)))
      }),
    )
  }

export const sayUno =
  (id: string, player: string): AppThunk =>
  (dispatch, getState) => {
    if (!selectCanSayUno(id, player)(getState())) return
    dispatch(
      run(async () => {
        dispatch(showGame(id, player, await uno.say_uno(id, player)))
      }),
    )
  }

export const catchPlayer =
  (id: string, player: string, accused: string): AppThunk =>
  (dispatch) => {
    dispatch(
      run(async () => {
        if (!(await uno.catch_uno(id, player, accused)))
          dispatch(
            uiActions.setNotice(
              `${accused} cannot be caught: they said UNO or someone has acted since.`,
            ),
          )
      }),
    )
  }
