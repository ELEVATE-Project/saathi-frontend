import Notification, { showNotification } from "../../components/ToastMessage/TotastMessage"
import "../../components/custom-style.css"
import "../../index.css"
import "./commonPageStyle.css"
import { useEffect, useState, useCallback } from "react"
import env from "../../utils/env"
import { useLanguage } from "../../hooks/useLanguage"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useSiteDataLocalStore, useSiteDataSessionStore, useUserDataLocalStore } from "store"
import { useSiteStorage } from "hooks/useStorage"
import Header from "../../components/Header"
import LanguageSelectionGrid from "../../components/LanguageSelectionGrid"
import LoadingSpinner from "../../components/LoadingSpinner"
import ROUTES from "../../url"
import { URL_PARAMS } from "constants/urls"
import { readElevateProfileApi } from "api/endpoints/user"
import { clearFromStorage } from "../../services/storage_service"
import { setLanguage } from "../../i18n"

function CommonHomePage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  useLanguage()
  const sessionLanguage = useSiteDataSessionStore(state => state.chatLanguage)
  const accessToken = useUserDataLocalStore(state => state.access_token)
  const setPreviousUrl = useSiteStorage()(state => state.setPreviousUrl)
  const [validatedToken, setValidatedToken] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [languageForLogin, setLanguageForLogin] = useState(null)

  const chatLanguage = sessionLanguage
  const isTokenValidating = !!accessToken && validatedToken !== accessToken

  useEffect(() => {
    const handlePageShow = event => {
      if (event.persisted) {
        document.documentElement.style.visibility = "hidden"
        window.location.reload()
      }
    }
    window.addEventListener("pageshow", handlePageShow)
    return () => window.removeEventListener("pageshow", handlePageShow)
  }, [])

  // Language selection is available before authentication and does not need
  // to revalidate an existing token. SSO validates users before entering chat.
  useEffect(() => {
    if (!accessToken) {
      setValidatedToken(null)
      return
    }

    let cancelled = false
    ;(async () => {
      try {
        const data = await readElevateProfileApi(accessToken)
        if (cancelled) return
        const profile = data?.profile_details
        if (!profile) {
          clearFromStorage()
          return
        }

        const store = useUserDataLocalStore.getState()
        store.setProfileId(profile.profileid)
        store.setFirstName(profile.first_name)
        store.setCompanyName(profile.company)
        store.setState(profile.state)
        setValidatedToken(accessToken)
      } catch (error) {
        if (cancelled) return
        console.error("[CommonHomePage] Token validation failed:", error)
        clearFromStorage()
        showNotification({ message: t("sessionValidationFailed"), type: "error" })
      }
    })()

    return () => { cancelled = true }
  }, [accessToken])

  useEffect(() => {
    setLanguage(chatLanguage)
  }, [chatLanguage])

  const handleLanguageSelect = useCallback(selectedLanguage => {
    if (isTokenValidating) return
    if (accessToken) {
      useSiteDataLocalStore.getState().setChatLanguage(selectedLanguage)
      useSiteDataLocalStore.getState().setHasSelectedLanguage(true)
      setPreviousUrl(window.location.href)
      navigate(ROUTES.COMMON_CHAT)
      return
    }

    setLanguageForLogin(selectedLanguage)
  }, [accessToken, isTokenValidating, setPreviousUrl, navigate])

  const handleLogin = useCallback(() => {
    if (!languageForLogin) return
    const loginRedirectUrl = env.LOGIN_REDIRECT_URL()
    if (!loginRedirectUrl) {
      navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE)
      return
    }

    const targetUrl = new URL(env.REDIRECT_URL_PATH(), env.SAATHI_FE_URL())
    targetUrl.searchParams.set(URL_PARAMS.LANGUAGE, languageForLogin)

    const finalLoginUrl = new URL(loginRedirectUrl)
    finalLoginUrl.searchParams.set(URL_PARAMS.REDIRECT_URL, targetUrl.toString())
    finalLoginUrl.searchParams.set(URL_PARAMS.PREFERRED_LANGUAGE, languageForLogin)

    setIsLoading(true)
    window.location.href = finalLoginUrl.toString()
  }, [languageForLogin, navigate])

  if (isTokenValidating) {
    return <LoadingSpinner isVisible={true} />
  }

  if (!accessToken && languageForLogin) {
    return (
      <>
        <Notification />
        <div className="sm:hidden flex flex-col" style={{ height: "100dvh" }}>
          <Header />
          <div className="bg-slate-50 flex flex-1 items-center justify-center">
            <button type="button" className="w-64 px-5 py-3 text-white rounded-md" style={{ backgroundColor: "#572E91" }} onClick={handleLogin}>
              {t("landing_login_btn")}
            </button>
          </div>
        </div>
        <div className="hidden sm:grid sm:grid-cols-2" style={{ minHeight: "100dvh" }}>
          <Header />
          <div className="bg-slate-50 flex items-center justify-center">
            <button type="button" className="w-64 px-5 py-3 text-white rounded-md" style={{ backgroundColor: "#572E91" }} onClick={handleLogin}>
              {t("landing_login_btn")}
            </button>
          </div>
        </div>
        <LoadingSpinner isVisible={isLoading} />
      </>
    )
  }

  return (
    <>
      <Notification />

      <div className="container max-w-full md mt-0 mx-auto grid md:grid-cols-2 px-0">
        <Header />
        <div className="w-full px-0">
          <div className="bg-slate-50 sm:pt-6 sm:h-[100%] flex flex-col justify-center mt-0 w-full">
            <div className="flex justify-end mr-6 relative block sm:hidden"></div>

            <LanguageSelectionGrid onSelect={handleLanguageSelect} />
          </div>
        </div>

        {/* Loading Spinner */}
        <LoadingSpinner isVisible={isLoading} />
      </div>
    </>
  )
}

export default CommonHomePage
