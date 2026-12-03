import useUserDataLocalStore from "store/slices/userData/userDataLocal"
import { STORE_NAME_CONSTANTS } from "store/constants"

/**
 * Reads the access token directly from localStorage to avoid the
 * Zustand persist hydration race condition. When the store hasn't
 * rehydrated yet, the Zustand state returns null even though the
 * token is persisted — this fallback keeps us on localStorage.
 */
export const getPersistedAccessToken = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_NAME_CONSTANTS.USER_DATA) || "{}")
    return stored?.state?.access_token || null
  } catch {
    return null
  }
}

/** The logged-in user's access token, or null for a guest. */
export const getAccessToken = () => useUserDataLocalStore.getState().access_token || getPersistedAccessToken()

/**
 * Headers for backend endpoints that need a verified login
 * (`/api/chatsession/`, `/api/companychat/`). Empty for a guest.
 */
export const authHeaders = () => {
  const token = getAccessToken()
  return token ? { "X-auth-token": token } : {}
}
