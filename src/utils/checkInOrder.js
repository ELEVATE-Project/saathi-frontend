/**
 * Where a socket MIP check-in goes in the chat.
 * The backend saves the chat-open check-in before the leader's first message and echoes a message
 * only once saved, so the check-in goes above unechoed leader messages (received === false). The
 * composer is held until it arrives; this covers one that slips through (older backend, slow task)
 * and never merges it into a streaming reply.
 */
import { CHAT_SOURCE } from "../constants/dynamic-chat"

// Client ids are Date.now() values; backend row ids are far below this.
export const CLIENT_ID_MIN = 1e12

// Last messages checked for the same frame check-in (shown twice in one visit).
const DUPLICATE_LOOKBACK = 3

const everyMessage = () => true

export const isDbId = id => Number.isInteger(id) && id > 0 && id < CLIENT_ID_MIN

/** Newest backend row id in the chat (0 if none). */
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
 * `history` with `checkIn` placed above this chat's trailing unechoed leader messages, else at the end.
 * `belongsToFlow` picks this chat's messages (the history holds other flows too).
 * Returns `history` itself if already shown:
 * - row id: any message of the chat has that id;
 * - frame (client id): the same check-in is in the last messages and came this visit (client id, or
 *   row id above `shownUpToId`, the newest row shown before the check-in wait).
 * An older same-text row is an earlier check-in, and different row ids are different check-ins.
 */
export function placeCheckIn(history, checkIn, belongsToFlow = everyMessage, shownUpToId = 0) {
  const list = Array.isArray(history) ? history : []
  const chatMessages = list.filter(belongsToFlow)
  if (isDbId(checkIn?.updated_at)) {
    if (chatMessages.some(msg => msg?.updated_at === checkIn.updated_at)) return list
  } else {
    const cameInThisVisit = msg => !(isDbId(msg?.updated_at) && msg.updated_at <= shownUpToId)
    if (chatMessages.slice(-DUPLICATE_LOOKBACK).some(msg => cameInThisVisit(msg) && sameCheckIn(msg, checkIn))) return list
  }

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

// Fields the leader edits on a shown message (MessageActionBar, FeedbackModal).
const FEEDBACK_FIELDS = ["thumbs_up", "thumbs_down"]

/**
 * History after reloading this chat from the server, or null to keep what is shown.
 * `before` = history at request time, `current` = now. This chat's messages (except `keepInChat`,
 * e.g. the intro) become `serverMessages`; other flows stay.
 * - Changed during the request, row id returned by the server: the same message edited (feedback) or
 *   given its row id. The server copy keeps its place, with the local feedback.
 * - Check-ins that came on the socket: placed again (placeCheckIn skips ones the server returned).
 * null if the server sent nothing, or anything else changed (leader sent, reply came), since
 * replacing would drop or double it.
 */
export function replaceChatMessages({ before, current, serverMessages, belongsToFlow = everyMessage, keepInChat = () => false, shownUpToId = 0 }) {
  if (!Array.isArray(serverMessages) || serverMessages.length === 0) return null
  const list = Array.isArray(current) ? current : []
  const earlier = new Set(Array.isArray(before) ? before : [])
  const serverIds = new Set(serverMessages.map(msg => msg?.updated_at).filter(isDbId))
  const changed = list.filter(msg => belongsToFlow(msg) && !keepInChat(msg) && !earlier.has(msg))
  const edited = new Map(changed.filter(msg => serverIds.has(msg?.updated_at)).map(msg => [msg.updated_at, msg]))
  const arrived = changed.filter(msg => !edited.has(msg?.updated_at))
  if (arrived.some(msg => !isCheckIn(msg))) return null

  const withFeedback = msg => {
    const local = edited.get(msg?.updated_at)
    if (!local) return msg
    const feedback = Object.fromEntries(FEEDBACK_FIELDS.filter(field => field in local).map(field => [field, local[field]]))
    return { ...msg, ...feedback }
  }
  let next = [...list.filter(msg => !belongsToFlow(msg) || keepInChat(msg)), ...serverMessages.map(withFeedback)]
  for (const checkIn of arrived) next = placeCheckIn(next, checkIn, belongsToFlow, shownUpToId)
  return next
}
