import Notification, { showNotification } from "../../components/ToastMessage/TotastMessage"
import "../../components/custom-style.css"
import "../../index.css"
import "./commonPageStyle.css"
import { useEffect, useState, useCallback } from "react"
import env from "../../utils/env"
import { useLanguage } from "../../hooks/useLanguage"
import { useMatch, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useSiteDataLocalStore, useSiteDataSessionStore, useUserDataLocalStore } from "store"
import { useSiteStorage } from "hooks/useStorage"
import Header from "../../components/Header"
import LanguageSelectionGrid from "../../components/LanguageSelectionGrid"
import LoadingSpinner from "../../components/LoadingSpinner"
import ROUTES from "../../url"
import { LANDING_PAGE_TEXT } from "constants/common"
import { URL_PARAMS } from "constants/urls"
import { readElevateProfileApi } from "api/endpoints/user"
import { clearFromStorage } from "../../services/storage_service"
import { setLanguage } from "../../i18n"

function CommonHomePage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const isLanguageSelectionPage = !!useMatch(ROUTES.LANGUAGE_SELECTION)
  const { languageButtonSelect } = useLanguage()
  const sessionLanguage = useSiteDataSessionStore(state => state.chatLanguage)
  const sessionLanguageSelected = useSiteDataSessionStore(state => state.hasSelectedLanguage)
  const savedLanguage = useSiteDataLocalStore(state => state.chatLanguage)
  const savedLanguageSelected = useSiteDataLocalStore(state => state.hasSelectedLanguage)
  const accessToken = useUserDataLocalStore(state => state.access_token)
  const setPreviousUrl = useSiteStorage()(state => state.setPreviousUrl)
  const [validatedToken, setValidatedToken] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const hasSelectedLanguage = sessionLanguageSelected || (!!accessToken && savedLanguageSelected)
  const chatLanguage = sessionLanguageSelected
    ? sessionLanguage
    : (savedLanguageSelected && accessToken ? savedLanguage : sessionLanguage)
  const isTokenValidating = !!accessToken && !isLanguageSelectionPage && validatedToken !== accessToken
  const showLanding = !accessToken && !isLanguageSelectionPage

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
    if (isLanguageSelectionPage) return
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
  }, [accessToken, isLanguageSelectionPage])

  useEffect(() => {
    setLanguage(chatLanguage)
  }, [chatLanguage])

  useEffect(() => {
    if (!accessToken || isTokenValidating || isLanguageSelectionPage) return
    if (!hasSelectedLanguage) {
      navigate(ROUTES.LANGUAGE_SELECTION, { replace: true })
      return
    }

    // Chat uses the session store; signed-in preferences also survive a new tab.
    for (const store of [useSiteDataSessionStore, useSiteDataLocalStore]) {
      store.getState().setChatLanguage(chatLanguage)
      store.getState().setHasSelectedLanguage(true)
    }
    setPreviousUrl(window.location.href)
    navigate(ROUTES.COMMON_CHAT, { replace: true })
  }, [accessToken, isTokenValidating, isLanguageSelectionPage, hasSelectedLanguage, chatLanguage, setPreviousUrl, navigate])

  const handleLanguageSelect = useCallback(selectedLanguage => {
    if (isTokenValidating) return
    if (accessToken) {
      useSiteDataLocalStore.getState().setChatLanguage(selectedLanguage)
      useSiteDataLocalStore.getState().setHasSelectedLanguage(true)
      setPreviousUrl(window.location.href)
      navigate(ROUTES.COMMON_CHAT)
      return
    }

    const loginRedirectUrl = env.LOGIN_REDIRECT_URL()
    if (!loginRedirectUrl) {
      navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE)
      return
    }

    const targetUrl = new URL(env.REDIRECT_URL_PATH(), env.SAATHI_FE_URL())
    targetUrl.searchParams.set(URL_PARAMS.LANGUAGE, selectedLanguage)

    const finalLoginUrl = new URL(loginRedirectUrl)
    finalLoginUrl.searchParams.set("redirectUrl", targetUrl.toString())
    finalLoginUrl.searchParams.set(URL_PARAMS.PREFERRED_LANGUAGE, selectedLanguage)

    setIsLoading(true)
    window.location.href = finalLoginUrl.toString()
  }, [accessToken, isTokenValidating, setPreviousUrl, navigate])

  if (isTokenValidating || (accessToken && !isLanguageSelectionPage && hasSelectedLanguage)) {
    return <LoadingSpinner isVisible={true} />
  }

  if (showLanding) {
    return (
      <>
        <Notification />
        {/* Mobile layout */}
        <div className="sm:hidden flex flex-col" style={{ height: "100dvh" }}>
          <div className="flex flex-col items-center justify-center px-4" style={{ height: "50dvh" }}>
            <img
              src={LANDING_PAGE_TEXT.LOGO}
              className="h-[45px] w-[130px] object-contain mb-3"
              alt="shikshalokam_logo"
            />
            <div className="text-center text-md text-slate-700 mb-1">
              <b>{LANDING_PAGE_TEXT.HEADING}</b>
            </div>
            <p className="text-center text-slate-700 mb-2">
              {LANDING_PAGE_TEXT.TAGLINE}
            </p>
            <img
              src="https://mohini-static.shikshalokam.org/fe-images/PNG/Shikshalokam/innovationpana-1@2x.png"
              className="object-contain"
              style={{ maxHeight: "200px", width: "auto" }}
              alt=""
            />
          </div>
          <div className="bg-slate-50 flex items-center justify-center" style={{ height: "50dvh" }}>
            <div className="w-64">
              <button
                type="button"
                className="w-full px-5 py-3 text-white rounded-md"
                style={{ backgroundColor: "#572E91" }}
                onClick={() => navigate(ROUTES.LANGUAGE_SELECTION)}
              >
                {LANDING_PAGE_TEXT.LOGIN_BTN}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop layout */}
        <div className="hidden sm:grid sm:grid-cols-2" style={{ minHeight: "100dvh" }}>
          <div className="px-8 flex flex-col items-center justify-center">
            <div className="w-full mb-6">
              <img
                src={LANDING_PAGE_TEXT.LOGO}
                className="h-[100px] w-[200px] object-contain"
                alt="shikshalokam_logo"
              />
            </div>
            <div className="text-center text-xl mb-2 text-slate-700">
              <b>{LANDING_PAGE_TEXT.HEADING}</b>
            </div>
            <p className="text-center text-slate-700 mb-4">
              {LANDING_PAGE_TEXT.TAGLINE}
            </p>
            <img
              src="https://mohini-static.shikshalokam.org/fe-images/PNG/Shikshalokam/innovationpana-1@2x.png"
              width="360"
              height="300"
              className="center-img custom-login-image"
              alt=""
            />
          </div>
          <div className="bg-slate-50 flex items-center justify-center">
            <div className="w-64">
              <button
                type="button"
                className="w-full px-5 py-3 text-white rounded-md"
                style={{ backgroundColor: "#572E91" }}
                onClick={() => navigate(ROUTES.LANGUAGE_SELECTION)}
              >
                {LANDING_PAGE_TEXT.LOGIN_BTN}
              </button>
            </div>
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
        {/* Desktop Header */}
        <Header languageButtonSelect={languageButtonSelect} isDesktop={true} />

        {/* Main Content */}
        <div className="w-full px-0">
          {/* Mobile Header */}
          <Header languageButtonSelect={languageButtonSelect} isDesktop={false} />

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
