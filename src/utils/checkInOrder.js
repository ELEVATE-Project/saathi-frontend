/**
 * Where a MIP check-in pushed over the socket goes in the chat (saathi-backend BE-05).
 *
 * The backend sends a chat's due check-in when the chat is opened, before the leader's first
 * message on that socket is saved: the consumer holds that message until the check-in task is
 * done, and echoes a message back only once it has saved it. So in the backend's order the
 * check-in comes before any leader message that has not been echoed yet (received === false).
 * The chat page holds the composer until the check-in arrives, so normally there is none; this
 * keeps the screen in the backend's order when one slips through (an older backend, a very slow
 * task), and never merges the check-in into a reply that is streaming.
 */
import { CHAT_SOURCE } from "../constants/dynamic-chat"

// Ids the chat page makes for messages are Date.now() values; ids from the backend are row ids, far below this.
export const CLIENT_ID_MIN = 1e12

// How many of the chat's last messages are checked for the same check-in (shown twice in one visit).
const DUPLICATE_LOOKBACK = 3

const everyMessage = () => true

export const isDbId = id => Number.isInteger(id) && id > 0 && id < CLIENT_ID_MIN

/** The newest backend row id among the chat's messages (0 when there is none). */
export function newestDbId(history, belongsToFlow = everyMessage) {
  return (Array.isArray(history) ? history : []).reduce(
    (max, msg) => (belongsToFlow(msg) && isDbId(msg?.updated_at) && msg.updated_at > max ? msg.updated_at : max),
    0
  )
}

const sameCheckIn = (a, b) =>
  a?.source === CHAT_SOURCE.BOT &&
  a?.msg === b?.msg &&
  a?.extra_content?.check_in === b?.extra_content?.check_in &&
  JSON.stringify(a?.extra_content?.mip_ids ?? []) === JSON.stringify(b?.extra_content?.mip_ids ?? [])

/**
 * A new history with `checkIn` (a bot message whose extra_content has check_in) placed above the
 * leader messages at the end of this chat that the backend has not echoed yet, else at the end.
 * `belongsToFlow(msg)` says which messages are this chat's (the history holds other flows too).
 * Returns `history` itself when the same check-in is already among the chat's last messages and
 * came in during this visit: shown from a frame (a client id), or loaded from the server with a row
 * id above `shownUpToId`, the newest row id the chat showed before the check-in wait began. An
 * older row with the same text is an earlier check-in (the leader may not have answered last
 * week's), so the new one is still shown.
 */
export function placeCheckIn(history, checkIn, belongsToFlow = everyMessage, shownUpToId = 0) {
  const list = Array.isArray(history) ? history : []
  const chatMessages = list.filter(belongsToFlow)
  const cameInThisVisit = msg => !(isDbId(msg?.updated_at) && msg.updated_at <= shownUpToId)
  if (chatMessages.slice(-DUPLICATE_LOOKBACK).some(msg => cameInThisVisit(msg) && sameCheckIn(msg, checkIn))) return list

  let insertAt = list.length
  for (let i = list.length - 1; i >= 0; i--) {
    const msg = list[i]
    if (!belongsToFlow(msg)) continue
    if (msg?.source === CHAT_SOURCE.USER && msg?.received === false) {
      insertAt = i
      continue
    }
    break
  }
  return [...list.slice(0, insertAt), checkIn, ...list.slice(insertAt)]
}

const isCheckIn = msg => !!msg?.extra_content?.check_in

/**
 * The history after this chat was loaded again from the server, or null to keep what is shown.
 * `before` is the history when the request was sent, `current` the history now. This chat's messages
 * (`belongsToFlow`, except those `keepInChat` keeps, such as the intro) become `serverMessages`; other
 * flows' messages stay. Check-ins that came on the socket during the request are placed again
 * (placeCheckIn leaves out one the server already returned). null when the server sent no messages,
 * or when anything else of this chat changed during the request (the leader sent, a reply came):
 * replacing would then drop or double those messages.
 */
export function replaceChatMessages({ before, current, serverMessages, belongsToFlow = everyMessage, keepInChat = () => false, shownUpToId = 0 }) {
  if (!Array.isArray(serverMessages) || serverMessages.length === 0) return null
  const list = Array.isArray(current) ? current : []
  const earlier = new Set(Array.isArray(before) ? before : [])
  const arrived = list.filter(msg => belongsToFlow(msg) && !keepInChat(msg) && !earlier.has(msg))
  if (arrived.some(msg => !isCheckIn(msg))) return null

  let next = [...list.filter(msg => !belongsToFlow(msg) || keepInChat(msg)), ...serverMessages]
  for (const checkIn of arrived) next = placeCheckIn(next, checkIn, belongsToFlow, shownUpToId)
  return next
}
