import ROUTES from "../url"

export const parseDeepLink = params => {
  const sessionId = params?.sessionId
  return sessionId ? { sessionId } : null
}

export const buildDeepLinkPath = sessionId => `${ROUTES.COMMON_CHAT}/${encodeURIComponent(sessionId)}`
