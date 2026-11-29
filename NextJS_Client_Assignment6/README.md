# UNO - Assignment 6 client (Next.js, server-side rendering)

The Assignment 5 client (`../React_Client_Assignment5`) converted to Next.js with the App Router. It plays one round of UNO against 1-3 other people through the GraphQL server in `../Server_Assignment3`, keeps Redux for state and RxJS for the messages from the server, and uses the functional model from Assignment 4 (`../FunctionalModel_Assignment4`).

## Run

Use Node 22.18+ or 24.12+ (required by the server). The game needs two programs running at the same time, each in its own terminal, started from the repository folder.

### 1. Start the game server (terminal 1)

The GraphQL server from Assignment 3 keeps the games, applies the rules and sends live updates. Start it first and keep it running:

```powershell
Set-Location 'Server_Assignment3'
npm install
npm start
```

Wait for `UNO GraphQL server ready at http://localhost:4000/graphql`.

### 2. Start the Next.js client (terminal 2)

Developer mode:

```powershell
Set-Location 'NextJS_Client_Assignment6'
npm install
npm run dev
```

Production mode:

```powershell
Set-Location 'NextJS_Client_Assignment6'
npm install
npm run build
npm run start
```

`npm install` is only needed the first time. Open http://localhost:3000 in one browser window per player, for example a normal and a private window.

Stop either program with `Ctrl + C`. If the server reports `EADDRINUSE` for port 4000, another copy of it is already running; stop that one first.

### What to check

- `npm run build` lists `/` as `○ (Static)` and `/game/[id]/[player]` as `ƒ (Dynamic)`.
- Refreshing a game page shows the cards at once, rendered by the server.
- The browser console shows no hydration errors.
- http://localhost:3000/game/999/Bob shows "Game not found".
- With the game server stopped, a game page shows "Something went wrong" with a "Try again" button.

## Play

1. Setup page: enter your name. Create a game for 2-4 players, or join one of the games waiting for players. The list updates live.
2. Waiting room: shows who has joined. The round starts automatically for everyone when the game is full.
3. Table: your opponents are at the top, your own cards at the bottom. Highlighted cards can be played; wild cards open a colour chooser. Draw when needed. Say UNO before playing down to one card. When an opponent has one card, "Catch missed UNO!" accuses them. Table activity shows every move, including who draws cards or misses a turn. When someone wins, the table shows the winner and a button back to setup.

The game and your name are part of the address (`/game/:id/:player`), so refreshing the page renders the game again on the server.

## Requirements covered

### Must have

- **Features from assignment 5.** The same screens, rules and live updates as the Assignment 5 client, still using Redux, RxJS and the Assignment 4 functional model.
- **Next.js for server-side rendering.** The game page is rendered on the server for every request with the player's current game, and the setup page is rendered at build time.
- **Works with `npm run dev` and with `npm run build` + `npm run start`.** Both were used to play complete games.

### Should have

- **Server and client components.** See the table below.
- **Deliberate static and dynamic pages.** `npm run build` lists them:

  ```
  ┌ ○ /                      (Static)   prerendered as static content
  ├ ○ /_not-found            (Static)
  └ ƒ /game/[id]/[player]    (Dynamic)  server-rendered on demand
  ```

### Could have

- The API is not moved into Next.js: the client keeps using the GraphQL server from Assignment 3, which is unchanged.

## Design

### Pages and routes (App Router)

| File | Route | Rendering | Why |
|---|---|---|---|
| `src/app/layout.tsx` | every page | Server component | The header and page frame are the same for everyone |
| `src/app/page.tsx` | `/` | **Static (SSG)**, built once by `npm run build` | The page uses no request data. The text and form are the same for everyone, so building them once is fastest. The open games are not part of the static HTML: they change constantly, so a list built at build time would be out of date. The client component loads and follows them in the browser. |
| `src/app/game/[id]/[player]/page.tsx` | `/game/:id/:player` | **Dynamic (SSR)**, on every request | A dynamic route, and every player sees different cards that change all the time. The server loads this player's view of the game, so the hand, the discard pile and the opponents are already in the HTML when the page arrives, instead of a "Loading..." screen. |
| `src/app/game/[id]/[player]/loading.tsx` | | Shown while the server loads the game | Streams a loading message immediately |
| `src/app/not-found.tsx` | | Static | Unknown game, or a player who is not in the game |
| `src/app/error.tsx` | | Client component (Next.js requires it) | The page could not be rendered, for example because the game server is not running |

### Server and client components

- **Server components** (no directive): `layout.tsx`, `page.tsx` for both routes, `loading.tsx` and `not-found.tsx`. They render only on the server, can be `async` and fetch data, and send no JavaScript of their own to the browser. The game page uses `src/game/serverApi.ts`, a plain `fetch` to the GraphQL server marked `server-only`, so it can never end up in the browser bundle.
- **Client components** (`'use client'`): `StoreProvider`, `SetupForm`, `GameView`, `WaitingRoom`, `GameTable`, `HeaderNav` and `error.tsx`. They use hooks, Redux, event handlers, the router and the WebSocket. They are rendered on the server first and then hydrated in the browser. `UnoCard` has no directive: it uses no hooks and is only used inside client components.

### Hydration and how hydration errors are avoided

After the HTML arrives, React hydrates it: it renders the client components again in the browser and attaches event handlers to the existing HTML. The browser's first render must produce exactly the same HTML as the server's, otherwise React reports a hydration error and renders again.

- **Same data on both sides.** The server component passes the game it loaded to the client components as a prop. Next.js sends that prop to the browser with the page, so the first render in the browser uses exactly the data the server used.
- **Browser-only work happens after hydration.** The WebSocket, the GraphQL client and the RxJS subscriptions are only started in `useEffect`, which does not run on the server. The Apollo client is created the first time it is used, so importing it on the server opens no connection.
- **Nothing in the render depends on the browser, time or chance.** No `window`, `localStorage`, `Date.now()` or `Math.random()` is used while rendering.
- **Live data only after hydration.** On the setup page the open-games list starts empty on the server and in the browser, and only fills in from the subscription after hydration.

### State management in an SSR application

A single global store would be shared by every request on the server, so one player could see another player's game. Instead:

1. `makeStore()` (`src/store/index.ts`) creates a new Redux store. The slices are the same as in Assignment 5.
2. `StoreProvider` (a client component) creates one store per page load with `useState(() => makeStore())`, so it is created once and kept between renders.
3. On the game page, the server component loads the game and passes it to `StoreProvider`, which puts it in the new store before the first render. The server and the browser therefore start from the same state.
4. After hydration, `GameView` starts `watchGame` in `useEffect`: RxJS merges the live game updates with a fresh load of the game, and dispatches each snapshot to the store. The subscription is closed in the clean-up function when the page is left.

### Conversion from Assignment 5

| Assignment 5 (React + Vite) | Assignment 6 (Next.js) |
|---|---|
| React Router routes in `App.tsx` | App Router folders: `app/page.tsx`, `app/game/[id]/[player]/page.tsx` |
| One global Redux store | `makeStore()` and one store per page load in `StoreProvider` |
| The game page loads the game in the browser | The server component loads it; the browser continues from there |
| `useNavigate`, `<Link to>` | `useRouter` from `next/navigation`, `<Link href>` |
| Apollo client created when the module loads | Created the first time it is used, in the browser only |
| `index.html`, `main.tsx` | `layout.tsx` |

Copied unchanged from Assignment 5: the Redux slices, `style.css` (as `globals.css`), `types.ts`, `activity.ts`, `WaitingRoom`, `GameTable` and `UnoCard` (with `'use client'` added where needed).

`next.config.ts` sets the repository folder as the project root, because the client imports the model from `../FunctionalModel_Assignment4`.

## Structure

- `src/app`: routes, layout, loading, error and not-found pages.
- `src/components`: `StoreProvider`, `SetupForm`, `GameView`, `HeaderNav`, `WaitingRoom`, `GameTable`, `UnoCard`.
- `src/store`: `makeStore()` and the Redux slices.
- `src/game/unoGame.ts`: Redux thunks for the player's actions, selectors, and `watchGame` / `watchPendingGames` with RxJS.
- `src/game/unoClient.ts`: browser-only Apollo client; subscriptions are returned as RxJS Observables.
- `src/game/serverApi.ts`: server-only `fetchGame` for the game page.
- `src/game/cards.ts`: turns the server's cards into functional-model cards; used on both sides.
- `src/game/activity.ts`: adds the effect of action cards to the table activity.
- `src/game/types.ts`, `src/game/config.ts`: types and the server addresses.

## Checks

```powershell
npm run lint
npm run build
```
