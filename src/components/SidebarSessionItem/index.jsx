import { useTranslation } from "react-i18next"
import { MIP_TAG_DISPLAY } from "constants/dynamic-chat"

const DATE_PARTS_OPTIONS = { day: "2-digit", month: "short", year: "numeric" }

/**
 * Last-activity date as "DD Mon, YYYY" (e.g. "25 Aug, 2026", "08 Mar, 2026"), with the
 * month in the user's language. Empty when the date is missing or invalid.
 */
function formatSessionDate(value, language) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  let parts
  try {
    parts = new Intl.DateTimeFormat(language || "en", DATE_PARTS_OPTIONS).formatToParts(date)
  } catch {
    parts = new Intl.DateTimeFormat("en", DATE_PARTS_OPTIONS).formatToParts(date)
  }
  const part = type => parts.find(p => p.type === type)?.value || ""
  return `${part("day")} ${part("month")}, ${part("year")}`
}

/**
 * SidebarSessionItem: one chat in the sidebar's Recents list.
 *
 * Line 1: the chat title, one line ending in "…" when too long (hover shows it in full).
 * Line 2: the chat's MIP tag, when it has one, and its last-activity date.
 *
 * @param {{session: string, title: string|null, mip_tag: string|null, updated_at: string|null}} item
 * @param {boolean} isActive  The chat open on screen.
 * @param {function} onSelect Called with the chat's session id.
 */
const SidebarSessionItem = ({ item, isActive, onSelect }) => {
  const { t, i18n } = useTranslation()
  const title = item.title || t("untitledChat")
  const tagDisplay = item.mip_tag ? MIP_TAG_DISPLAY[item.mip_tag] : null
  const tagLabel = tagDisplay ? t(tagDisplay.labelKey) : ""
  const tagDescription = tagDisplay ? t("mipTagAria", { tag: tagLabel }) : ""
  const date = formatSessionDate(item.updated_at, i18n.resolvedLanguage || i18n.language)

  return (
    <div
      className={`chat-sidebar-session-item${isActive ? " chat-sidebar-session-item--active" : ""}`}
      onClick={() => onSelect(item.session)}
    >
      <span className="chat-sidebar-session-title" title={title}>
        {title}
      </span>
      {(tagDisplay || date) && (
        <span className="chat-sidebar-session-meta">
          {tagDisplay && (
            <span
              className="mip-tag"
              style={{ color: tagDisplay.color, background: tagDisplay.background }}
              title={tagDescription}
              aria-label={tagDescription}
            >
              {tagLabel}
            </span>
          )}
          {date && <span className="chat-sidebar-session-date">{date}</span>}
        </span>
      )}
    </div>
  )
}

export default SidebarSessionItem
