// Adds what an action card did to the server's table activity, for example
// "C played wild draw four and chose yellow. B draws 4 cards and misses a turn."

type Effect = { pattern: RegExp; text: (next: string, twoPlayers: boolean, clockwise: boolean) => string }

const effects: Effect[] = [
  { pattern: / played wild draw four/, text: (next) => `${next} draws 4 cards and misses a turn.` },
  { pattern: / played \w+ draw two\./, text: (next) => `${next} draws 2 cards and misses a turn.` },
  { pattern: / played \w+ skip\./, text: (next) => `${next} misses a turn.` },
  {
    pattern: / played \w+ reverse\./,
    // With two players a reverse works like a skip
    text: (next, twoPlayers, clockwise) =>
      twoPlayers ? `${next} misses a turn.` : `Play now goes ${clockwise ? 'clockwise' : 'counterclockwise'}.`,
  },
]

// events are newest first, and direction is the direction now. Walking back
// through the events, every reverse card flips the direction that was in effect before it
export function explainEvents(
  events: readonly string[],
  players: readonly string[],
  direction: string | null,
): string[] {
  let clockwise = direction !== 'counterclockwise'
  return events.map((event) => {
    const index = players.findIndex((name) => event.startsWith(`${name} played `))
    const effect = effects.find(({ pattern }) => pattern.test(event))
    if (index === -1 || !effect || event.includes('won the round')) return event
    const count = players.length
    const next = players[(index + (clockwise ? 1 : -1) + count) % count]
    const explained = `${event} ${effect.text(next, count === 2, clockwise)}`
    if (/ reverse\./.test(event)) clockwise = !clockwise
    return explained
  })
}
