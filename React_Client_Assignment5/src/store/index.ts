import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import cards from './cardsSlice'
import currentPlayer from './currentPlayerSlice'
import discardPile from './discardPileSlice'
import ongoingGame from './ongoingGameSlice'
import pendingGames from './pendingGamesSlice'
import playerHands from './playerHandsSlice'
import ui from './uiSlice'

// One Redux store with a slice for each Pinia store from Assignment 3
export const store = configureStore({
  reducer: { pendingGames, ongoingGame, playerHands, currentPlayer, discardPile, cards, ui },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>

// Typed versions of the react-redux hooks
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
