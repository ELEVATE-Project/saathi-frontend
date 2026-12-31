import Notification, { showNotification } from "../../components/ToastMessage/TotastMessage"
import "../../components/custom-style.css"
import "../../index.css"
import "./commonPageStyle.css"
import { useEffect, useState, useCallback } from "react"
import { FiGlobe, FiChevronDown } from "react-icons/fi"
import env from "../../utils/env"
import { useLanguage } from "../../hooks/useLanguage"
import { useFlowLanguages } from "../../hooks/useFlowLanguages"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useSiteDataLocalStore, useSiteDataSessionStore, useUserDataLocalStore } from "store"
import { useSiteStorage } from "hooks/useStorage"
import Header from "../../components/Header"
import LanguageSelectionGrid from "../../components/LanguageSelectionGrid"
import LoadingSpinner from "../../components/LoadingSpinner"
import ROUTES from "../../url"
import { URL_PARAMS } from "../../constants/urls"
import { LANDING_PAGE_TEXT } from "constants/common"
import { useUserDataLocalStore } from "store"
import { readElevateProfileApi } from "api/endpoints/user"
import { clearFromStorage } from "../../services/storage_service"
import { setLanguage } from "../../i18n"

function CommonHomePage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  useLanguage()
  const { availableLanguages } = useFlowLanguages()
  const sessionLanguage = useSiteDataSessionStore(state => state.chatLanguage)
  const accessToken = useUserDataLocalStore(state => state.access_token)
  const setPreviousUrl = useSiteStorage()(state => state.setPreviousUrl)
  const [validatedToken, setValidatedToken] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [languageForLogin, setLanguageForLogin] = useState(null)

  const chatLanguage = sessionLanguage
  const isTokenValidating = !!accessToken && validatedToken !== accessToken
  const isLanguageSelectionVisible = !isTokenValidating && !(!accessToken && languageForLogin)

  useEffect(() => {
    if (!isLanguageSelectionVisible) return
    window.history.pushState(window.history.state, "", window.location.href)
  }, [isLanguageSelectionVisible])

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

  const handleLoginLanguageChange = useCallback(event => {
    const selectedLanguage = event.target.value
    setLanguageForLogin(selectedLanguage)
    useSiteDataSessionStore.getState().setChatLanguage(selectedLanguage)
    useSiteDataSessionStore.getState().setHasSelectedLanguage(true)
  }, [])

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
    const renderLanguageDropdown = (wrapperClassName = "") => (
      <div className={`relative flex items-center ${wrapperClassName}`}>
        <FiGlobe className="w-5 h-5 text-[#572E91] pointer-events-none absolute left-3.5" />
        <select
          aria-label={t("languageQuestion")}
          value={languageForLogin}
          onChange={handleLoginLanguageChange}
          className="appearance-none pl-11 pr-10 py-2.5 text-base font-medium bg-white/90 backdrop-blur-sm text-slate-700 border border-slate-200 rounded-full shadow-sm hover:border-[#572E91]/40 focus:outline-none focus:ring-2 focus:ring-[#572E91]/20 focus:border-[#572E91] cursor-pointer transition-colors"
        >
          {availableLanguages.map(lang => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
        <FiChevronDown className="w-5 h-5 text-slate-500 pointer-events-none absolute right-3.5" />
      </div>
    )

    const loginButton = (
      <button type="button" className="w-64 px-5 py-3 text-white rounded-md" style={{ backgroundColor: "#572E91" }} onClick={handleLogin}>
        {t("landing_login_btn")}
      </button>
    )

    return (
      <>
        <Notification />
        <div className="sm:hidden flex flex-col" style={{ height: "100dvh" }}>
          <Header localized topRightAction={renderLanguageDropdown()} />
          <div className="bg-slate-50 flex flex-1 items-center justify-center">
            {loginButton}
          </div>
        </div>
        <div className="hidden sm:grid sm:grid-cols-2 relative" style={{ minHeight: "100dvh" }}>
          {renderLanguageDropdown("!absolute top-6 right-6 z-10")}
          <Header localized />
          <div className="bg-slate-50 flex items-center justify-center">
            {loginButton}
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
          <div className="sm:bg-slate-50 sm:pt-6 sm:h-[100%] flex flex-col justify-center mt-0 w-full">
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
