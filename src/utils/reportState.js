/**
 * What a chat's messages say about its celebratory reports (Mitra), to decide whether to ask the server again
 * (refreshReports in dynamic-voice-chat.jsx).
 */
import {
  MIP_REPORT_KEY,
  MIP_REPORT_LINE_BEING_PREPARED,
  MIP_REPORT_STATUS_KEY,
  MIP_REPORT_UPDATE_KEY,
} from "../constants/dynamic-chat"
import { isDbId } from "./checkInOrder"

export const REPORT_STATE = {
  NONE: "none",             // no report link, card or status line in this chat
  PREPARING: "preparing",   // Mitra is still making a report that has no card yet
  ARRIVED: "arrived",       // a card or "updated" line newer than `sinceId`, and no report without a card
  OPEN: "open",             // anything else: not started, left midway, or nothing new
}

/** `messages`: this chat's messages, oldest first. `sinceId`: the newest row id shown when the refresh started. */
export function reportState(messages, sinceId = 0) {
  const reports = new Map()   // MIP id -> { hasCard, preparing }, as its newest message leaves it
  let arrived = false
  for (const msg of Array.isArray(messages) ? messages : []) {
    const extra = msg?.extra_content
    if (!extra || typeof extra !== "object") continue
    const card = extra[MIP_REPORT_KEY]?.mip_id ?? extra[MIP_REPORT_UPDATE_KEY]?.mip_id
    const status = extra[MIP_REPORT_STATUS_KEY]
    const mipId = card ?? status?.mip_id ?? extra.redirect?.mip_id
    if (mipId == null) continue
    const report = reports.get(mipId) ?? { hasCard: false, preparing: false }
    if (card != null) {
      report.hasCard = true
      if (isDbId(msg.updated_at) && msg.updated_at > sinceId) arrived = true
    } else if (status) {
      report.preparing = status.line === MIP_REPORT_LINE_BEING_PREPARED
    }
    reports.set(mipId, report)
  }
  if (reports.size === 0) return REPORT_STATE.NONE
  const withoutCard = [...reports.values()].filter(report => !report.hasCard)
  if (withoutCard.some(report => report.preparing)) return REPORT_STATE.PREPARING
  return arrived && withoutCard.length === 0 ? REPORT_STATE.ARRIVED : REPORT_STATE.OPEN
}
