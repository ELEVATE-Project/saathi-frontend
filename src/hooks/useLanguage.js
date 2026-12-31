import { useState, useEffect } from "react"
import { setLanguage } from "i18n"
import { useSiteDataSessionStore } from "store"
import { useSearchParams } from "react-router-dom"
import { URL_PARAMS } from "constants/urls"
import { languageList } from "pages/ShikshalokamVoiceChat/enum"

// Get default language based on usecase type
export const useLanguage = () => {
  const [searchParams] = useSearchParams()
  const urlLanguage = [searchParams.get(URL_PARAMS.PREFERRED_LANGUAGE), searchParams.get(URL_PARAMS.LANGUAGE)]
    .find(value => languageList.some(language => language.value === value))

  const setChatLanguage = useSiteDataSessionStore(state => state.setChatLanguage)
  const hasSelectedLanguage = useSiteDataSessionStore(state => state.hasSelectedLanguage)
  const setHasSelectedLanguage = useSiteDataSessionStore(state => state.setHasSelectedLanguage)

  // TODO: Can be deprecated
  /**
   * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
   */
  const [languageButtonSelect, setLanguageButtonSelect] = useState(false)

  useEffect(() => {
    if (urlLanguage) {
      setLanguageButtonSelect(false)
    } else if (hasSelectedLanguage) {
      setLanguageButtonSelect(true)
    }
  }, [urlLanguage, hasSelectedLanguage])

  // Auto-apply URL language on mount
  useEffect(() => {
    if (urlLanguage) {
      setHasSelectedLanguage(true)
      setLanguage(urlLanguage)
      setChatLanguage(urlLanguage)
      setLanguageButtonSelect(false)
    }
  }, [urlLanguage, setHasSelectedLanguage, setChatLanguage])

  const handleLanguageChange = (newLanguage, audioRef, stopAllAudio, setStopAudioTriggered) => {
    audioRef.current = null
    setStopAudioTriggered(true)
    stopAllAudio()
    setLanguage(newLanguage)
  }

  return {
    languageButtonSelect,
    handleLanguageChange,
  }
}
