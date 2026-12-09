/**
 * Chat message source identifiers
 * Used to distinguish between bot and user messages throughout chatHistory.
 */
export const CHAT_SOURCE = {
  BOT: "bot",
  USER: "user",
}

/**
 * Special / reserved updated_at IDs that are not real chat messages.
 * Used to skip or filter these entries in history processing.
 */
export const CHAT_SPECIAL_IDS = {
  INTRO_MSG: "intro_msg_id",
}

/**
 * Feedback types for chat messages
 */
export const FEEDBACK_TYPE = {
  THUMBS_UP: "thumbs_up",
  THUMBS_DOWN: "thumbs_down",
}

/**
 * Feedback payload default structures
 */
export const DESELECT_FEEDBACK_PAYLOAD = {
  thumbs_up: false,
  thumbs_down: false,
  comment: "",
}

export const FEEDBACK_PAYLOAD = {
  DESELECT: DESELECT_FEEDBACK_PAYLOAD,
}

/**
 * Chat source search type identifiers
 */
export const SOURCE_TYPE = {
  WEB_SEARCH: "web_search",
  KB_SEARCH: "kb_search",
}

/**
 * Default source logos
 */
export const DEFAULT_SOURCE_LOGO = "/assets/source_logo.svg"

/**
 * MIP tag on a chat in the sidebar.
 * Keys are the backend's tag values (chatsession API `mip_tag`, and the live
 * `extra_content.mip_indicator.tag`); the backend decides which MIP state shows which tag
 * (saathi-backend chatbot/services/mip/indicator.py). Each gives its translation key and
 * the text colour and background of the tag.
 * A tag not listed here, or null (no MIP, or a closed one), shows no tag.
 */
export const MIP_TAG_DISPLAY = {
  GENERATED: { labelKey: "mipGenerated", color: "#8a5a10", background: "#fdf6e8" },
  IN_PROGRESS: { labelKey: "mipInProgress", color: "#3a45ad", background: "#f4f5fe" },
  COMPLETED: { labelKey: "mipCompleted", color: "#427b4e", background: "#f2f9f4" },
  STORY_GENERATED: { labelKey: "mipStoryGenerated", color: "#572e91", background: "#f6f0fc" },
}
