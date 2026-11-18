# UNO - Assignment 5 client

The Assignment 3 client (`../Vue_Client_Assignment3`) converted from Vue/Pinia to React/Redux. It plays one round of UNO against 1-3 other people through the GraphQL server in `../Server_Assignment3`, uses RxJS for the messages from the server, and uses the functional model from Assignment 4 (`../FunctionalModel_Assignment4`).

## Run

Use Node 22.18+ or 24.12+. Start the server first (see `../Server_Assignment3/README.md`), then:

```powershell
Set-Location 'React_Client_Assignment5'
npm install
npm run dev
```

Open the local URL printed by Vite (http://localhost:5173, or 5174 if another client is already running) in one browser window per player, for example a normal and a private window.

## Play

1. Setup screen: enter your name. Create a game for 2-4 players, or join one of the games waiting for players. The list updates live.
2. Waiting room: shows who has joined. The round starts automatically for everyone when the game is full.
3. Table (playing screen): your opponents are at the top, your own cards at the bottom. Highlighted cards can be played; wild cards open a colour chooser. Draw when needed. Say UNO before playing down to one card. When an opponent has one card, "Catch missed UNO!" accuses them. Table activity shows every move, including who draws cards or misses a turn. When someone wins, the table shows the winner and a button back to setup.

The game and your name are part of the address (`/game/:id/:player`), so refreshing the page loads the game again from the server. "New game" returns to setup; the server keeps the game for the other players.

## Requirements covered

### Must have

- **Keeps the features from assignments 1-3.** The same screens and features as the Assignment 3 client: identify yourself, create and join games, play by the official rules (legal plays, Skip, Reverse, Draw Two, wild colour choice, Wild Draw Four, saying and catching UNO), live updates for every player, and a winner screen.
- **Uses the functional model from assignment 4.** Card types come from `FunctionalModel_Assignment4/src/model/card.ts`, and cards from the server are built with its `numberedCard`, `actionCard` and `wildCard` functions (`src/game/unoClient.ts`).
- **Redux for state management.** Redux Toolkit store in `src/store`, with one slice for each Pinia store from Assignment 3.
- **RxJS for handling messages from the server.** The GraphQL subscriptions are RxJS Observables, transformed with `map` and `filter`. `merge` combines the live updates with the first load, and each message is dispatched to Redux (`src/game/unoGame.ts`).

### Should have

- **React for rendering.** Every Vue component and view is rewritten as a React function component, with React Router for the two routes.

## How it was converted

| Assignment 3 (Vue) | Assignment 5 (React) |
|---|---|
| Pinia stores in `src/stores` | Redux slices in `src/store` |
| `useUnoGame.ts` (composable) | `unoGame.ts`: Redux thunks for actions, selectors for derived values |
| Callbacks for subscriptions (`onGameUpdated`) | RxJS Observables (`gameUpdates$`, `pendingGames$`) |
| `.vue` components and views | `.tsx` components and views |
| vue-router | react-router-dom |
| OO model (`OOModel_Assignmet1`) | Functional model (`FunctionalModel_Assignment4`) |

`style.css`, the GraphQL queries and mutations and the game types are copied from Assignment 3, so the client looks and talks to the server the same way.

## Structure

- `src/store`: the Redux store (`index.ts`) and its slices: `pendingGamesSlice` (games waiting for players), `ongoingGameSlice` (the game this player is in), `playerHandsSlice` (names and card counts), `currentPlayerSlice` (whose turn it is), `discardPileSlice` (top card and current colour), `cardsSlice` (your hand and the cards you may play) and `uiSlice` (error, notice, busy and a wild card waiting for a colour).
- `src/game/unoGame.ts`: thunks for every action (`chooseCard`, `chooseColor`, `draw`, `sayUno`, `catchPlayer`), selectors (`selectMyTurn`, `selectCanSayUno`) and `watchGame` / `watchPendingGames`, which subscribe to the server with RxJS and copy the newest snapshot into the store. Older snapshots are ignored, so messages arriving out of order cannot overwrite newer ones.
- `src/game/unoClient.ts`: Apollo Client with HTTP for queries and mutations and a WebSocket for subscriptions, which are returned as RxJS Observables.
- `src/game/activity.ts`: adds the effect of action cards to the table activity, for example "B draws 4 cards and misses a turn." It works out the next player from the players and the direction, so the server is unchanged.
- `src/game/types.ts`: the game state and open games types.
- `src/App.tsx`: the page header and the routes: setup at `/`, game at `/game/:id/:player`.
- `src/views`: `SetupView.tsx` lists the open games and creates or joins a game; `GameView.tsx` follows the game and dispatches the player's actions.
- `src/components`: `WaitingRoom.tsx` and `GameTable.tsx` read the store and call back with the player's choices; `UnoCard.tsx` shows one card.

The server decides which cards are playable and sends each player only their own hand, so the client contains no rule logic.

## Checks

```powershell
npm run build
npm run lint
```

`npm run build` type-checks with TypeScript and builds for production; `npm run lint` runs ESLint.
