import { useTranslation } from "react-i18next"
import { LANDING_PAGE_TEXT } from "constants/common"

const Header = ({ localized = false, topRightAction = null }) => {
  const { t } = useTranslation()
  const heading = localized ? t("landing_heading", LANDING_PAGE_TEXT.HEADING) : LANDING_PAGE_TEXT.HEADING
  const tagline = localized ? t("landing_tagline", LANDING_PAGE_TEXT.TAGLINE) : LANDING_PAGE_TEXT.TAGLINE
  const logoImg = (
    <img
      src={LANDING_PAGE_TEXT.LOGO}
      className={`h-[45px] w-[130px] object-contain${topRightAction ? "" : " mb-3"}`}
      alt="shikshalokam_logo"
    />
  )

  return (
    <>
      <div className="sm:hidden flex flex-col items-center justify-center px-4 pt-4 pb-0">
        {topRightAction ? (
          <div className="w-full flex items-center justify-between mb-3">
            {logoImg}
            {topRightAction}
          </div>
        ) : (
          logoImg
        )}
        <div className="text-center text-md text-slate-700 mb-1"><b>{heading}</b></div>
        <p className="text-center text-slate-700 mb-2">{tagline}</p>
        <img
          src="https://mohini-static.shikshalokam.org/fe-images/PNG/Shikshalokam/innovationpana-1@2x.png"
          className="object-contain"
          style={{ maxHeight: "200px", width: "auto" }}
          alt=""
        />
      </div>
      <div className="hidden sm:flex px-8 flex-col items-center justify-center">
        <div className="w-full mb-6">
          <img src={LANDING_PAGE_TEXT.LOGO} className="h-[100px] w-[200px] object-contain" alt="shikshalokam_logo" />
        </div>
        <div className="text-center text-xl mb-2 text-slate-700"><b>{heading}</b></div>
        <p className="text-center text-slate-700 mb-4">{tagline}</p>
        <img
          src="https://mohini-static.shikshalokam.org/fe-images/PNG/Shikshalokam/innovationpana-1@2x.png"
          width="360"
          height="300"
          className="center-img custom-login-image"
          alt=""
        />
      </div>
    </>
)
}

export default Header
