import { LANGUAGE_SELECTION_TEXT } from "constants/common"
import { clearFromStorage } from "../services/storage_service"
import { useFlowLanguages } from "../hooks/useFlowLanguages"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useSiteDataSessionStore } from "store"
import ROUTES from "../url"

const LanguageSelectionGrid = ({ onSelect }) => {
  const navigate = useNavigate()

  const setChatLanguage = useSiteDataSessionStore(state => state.setChatLanguage)
  const setHasSelectedLanguage = useSiteDataSessionStore(state => state.setHasSelectedLanguage)

  const {
    availableLanguages,
    isError: isFlowLanguagesError,
    error: flowLanguagesError,
    isLoading: isFlowLanguagesLoading,
  } = useFlowLanguages()

  useEffect(() => {
    if (!isFlowLanguagesError) return

    if (flowLanguagesError?.response?.status === 404) {
      console.error("Flow not found or inactivate, navigating to home page")
      clearFromStorage()
      navigate(ROUTES.SHIKSHALOKAM_HOME_PAGE, { replace: true })
    }
  }, [flowLanguagesError, isFlowLanguagesError])

  const handleLanguageClick = langValue => {
    setChatLanguage(langValue)
    setHasSelectedLanguage(true)
    onSelect?.(langValue)
  }

  return (
    <>
      <div className="text-center text-lg md:text-2xl sm:text-md mt-0 sm:mt-[100px] text-slate-700">
        <b>{LANGUAGE_SELECTION_TEXT.WELCOME}</b>
      </div>
      <p className="sm:text-xl text-md font-semibold text-center">{LANGUAGE_SELECTION_TEXT.SELECT_PREFERRED_LANGUAGE}</p>
      <div className="mt-4 mb-10 grid grid-cols-2 gap-3 md:gap-6 lg:px-[80px] md:px-[20px] sm:px-[20px] px-[10px]">
        {isFlowLanguagesLoading &&
          Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="div14-lang animate-skeleton m-0 h-[100px]"></div>
          ))}
        {!isFlowLanguagesLoading &&
          availableLanguages.map((lang, index, arr) => {
            const isLastOdd = arr.length % 2 !== 0 && index === arr.length - 1
            return (
              <div
                key={lang.value}
                className={`div14-lang m-0 h-[100px] flex items-center justify-center${isLastOdd ? " col-span-2 w-1/2 mx-auto" : ""}`}
                onClick={() => handleLanguageClick(lang.value)}
              >
                <button className="w-full text-center">{lang.label}</button>
              </div>
            )
          })}
      </div>
    </>
  )
}

export default LanguageSelectionGrid
