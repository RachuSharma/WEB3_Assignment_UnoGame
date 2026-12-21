import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import cards from './cardsSlice'
import currentPlayer from './currentPlayerSlice'
import discardPile from './discardPileSlice'
import ongoingGame from './ongoingGameSlice'
import pendingGames from './pendingGamesSlice'
import playerHands from './playerHandsSlice'
import ui from './uiSlice'

// A function instead of one shared store: on the server every request gets its own store,
// so one player's game can never leak into another player's page
export const makeStore = () =>
  configureStore({
    reducer: { pendingGames, ongoingGame, playerHands, currentPlayer, discardPile, cards, ui },
  })

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>

// Typed versions of the react-redux hooks
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
