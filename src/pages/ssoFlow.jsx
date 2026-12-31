import "../components/custom-style.css"
import "../index.css"
import { BiLoader } from "react-icons/bi"
import { clearFromStorage } from "../services/storage_service"
import { getSessionDetailsApi } from "../api/endpoints/chat"
import { DEFAULT_LANGUAGE, languageList } from "./ShikshalokamVoiceChat/enum"
import { readElevateProfileApi } from "../api/endpoints/user"
import { setLanguage } from "../i18n"
import { URL_PARAMS } from "constants/urls"
import { useChatDataLocalStore, useSiteDataLocalStore, useSiteDataSessionStore, useUserDataLocalStore } from "store"
import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import ROUTES from "../url"
import { env } from "utils/env"

function SsoFlow() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const { setSsoRerouteURL } = useSiteDataLocalStore.getState()
  const { setFlow, setSessionId, setIsNewChatOpen, setProjectId, setTaskId } = useChatDataLocalStore.getState()
  const { setFirstName, setCompanyName, setState, setAcceptedTnC, setAccessToken, setRefreshToken, setProfileId } = useUserDataLocalStore.getState()

  useEffect(() => {
    async function fetchProfileDetails() {
      const accessToken = searchParams.get(URL_PARAMS.ACCESS_TOKEN)
      const refreshToken = searchParams.get(URL_PARAMS.REFRESH_TOKEN)
      const projectId = searchParams.get(URL_PARAMS.PROJECT_ID)
      const taskId = searchParams.get(URL_PARAMS.TASK_ID)
      const sessionId = searchParams.get(URL_PARAMS.SESSION_ID)
      // Capture the pre-login choice before clearFromStorage resets both stores.
      const sessionSite = useSiteDataSessionStore.getState()
      const savedSite = useSiteDataLocalStore.getState()
      const selectedLanguage = [
        searchParams.get(URL_PARAMS.PREFERRED_LANGUAGE),
        searchParams.get(URL_PARAMS.LANGUAGE),
        sessionSite.hasSelectedLanguage && sessionSite.chatLanguage,
        savedSite.hasSelectedLanguage && savedSite.chatLanguage,
      ].find(value => languageList.some(language => language.value === value))
      let rerouteRaw = searchParams.get(URL_PARAMS.RE_ROUTE_URL) || ""
      if (rerouteRaw.startsWith('"') && rerouteRaw.endsWith('"')) {
        rerouteRaw = rerouteRaw.slice(1, -1)
      }

      if (env.AUTH_METHOD() === "url" && (!accessToken || accessToken === "")) {
        navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE, { replace: true })
        return
      }

      let data
      try {
        data = await readElevateProfileApi(accessToken)
      } catch (error) {
        console.error("[SsoFlow] readElevateProfileApi failed:", error)
        clearFromStorage()
        navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE, { replace: true })
        return
      }

      if (data) {
        const profile_details = data?.profile_details
        if (profile_details) {
          clearFromStorage()
          const chatLanguage = selectedLanguage || (
            languageList.some(language => language.value === profile_details.route)
              ? profile_details.route
              : DEFAULT_LANGUAGE
          )
          for (const store of [useSiteDataSessionStore, useSiteDataLocalStore]) {
            store.getState().setChatLanguage(chatLanguage)
            store.getState().setHasSelectedLanguage(!!selectedLanguage)
          }
          setLanguage(chatLanguage)
          if (sessionId && sessionId !== "" && sessionId !== "null") {
            setSessionId(sessionId)
          } else {
            const session = await getSessionDetailsApi()
            if (session?.sessionid) {
              setSessionId(session.sessionid)
            }
          }
          setSsoRerouteURL(rerouteRaw)
          setFirstName(profile_details.first_name)
          setCompanyName(profile_details.company)
          setState(profile_details.state)
          setFlow(env.FLOW_NAME())
          const hasAcc = profile_details.has_accepted_tnc
          setAcceptedTnC(typeof hasAcc === "string" ? hasAcc : "ONGOING")
          setAccessToken(env.AUTH_METHOD() === "url" ? accessToken : true)
          if (refreshToken) setRefreshToken(refreshToken)
          setProfileId(profile_details.profileid)
          setIsNewChatOpen(true)
          setProjectId(projectId)
          setTaskId(taskId)

          navigate(
            selectedLanguage ? ROUTES.COMMON_CHAT : ROUTES.SHIKSHALOKAM_HOME_PAGE,
            { replace: true, state: { showLanguageSelection: !selectedLanguage } }
          )
        } else {
          clearFromStorage()
          navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE, { replace: true })
        }
      } else {
        clearFromStorage()
        navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE, { replace: true })
      }
    }

    fetchProfileDetails()
  }, [searchParams])

  return (
    <div className="container max-w-full md mt-0 mx-auto grid md:grid-cols-2 justify-center h-screen">
      <div className="login-load-spinner">
        <div className="login-div67">
          <BiLoader className="login-rotate-loader login-loader-icon" />
        </div>
      </div>
    </div>
  )
}

export default SsoFlow
