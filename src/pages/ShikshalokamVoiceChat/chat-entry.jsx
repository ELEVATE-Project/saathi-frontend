import { BiLoader } from "react-icons/bi"
import { getSessionDetails } from "../../services/api.service"
import { languageList } from "./enum"
import { Navigate } from "react-router-dom"
import { setLanguage } from "../../i18n"
import { useEffect, useState } from "react"
import { useSiteDataSessionStore } from "store"
import { buildDeepLinkPath } from "../../utils/deepLink"
import ROUTES from "../../url"
import useChatDataLocalStore from "../../store/slices/chatData/chatDataLocal"
import useUserDataLocalStore from "../../store/slices/userData/userDataLocal"

function ChatEntry() {
  const accessToken = useUserDataLocalStore(state => state.access_token)
  const [sessionId, setSessionId] = useState(() => useChatDataLocalStore.getState().sessionId)

  useEffect(() => {
    if (!accessToken || sessionId) return
    let cancelled = false
    ;(async () => {
      try {
        const session = await getSessionDetails()
        if (cancelled || !session?.sessionid) return
        const store = useChatDataLocalStore.getState()
        store.setIsOldChatOpen(false)
        store.setIsNewChatOpen(true)
        store.setSessionId(session.sessionid)
        setLanguage(useSiteDataSessionStore.getState().chatLanguage || languageList[0].value)
        setSessionId(session.sessionid)
      } catch (error) {
        console.error("[ChatEntry] session bootstrap failed:", error)
      }
    })()
    return () => { cancelled = true }
  }, [accessToken, sessionId])

  if (!accessToken) return <Navigate to={ROUTES.SHIKSHALOKAM_HOME_PAGE} replace />
  if (sessionId) return <Navigate to={buildDeepLinkPath(sessionId)} replace />
  return (
    <div className="loader-load-spinner">
      <div className="div67">
        <BiLoader className="loader-rotate-loader loader-icon" />
      </div>
    </div>
  )
}

export default ChatEntry
