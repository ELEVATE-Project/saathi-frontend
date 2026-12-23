import { LANDING_PAGE_TEXT } from "constants/common"

const Header = () => (
  <>
    <div className="sm:hidden flex flex-col items-center justify-center px-4" style={{ minHeight: "50dvh" }}>
      <img src={LANDING_PAGE_TEXT.LOGO} className="h-[45px] w-[130px] object-contain mb-3" alt="shikshalokam_logo" />
      <div className="text-center text-md text-slate-700 mb-1"><b>{LANDING_PAGE_TEXT.HEADING}</b></div>
      <p className="text-center text-slate-700 mb-2">{LANDING_PAGE_TEXT.TAGLINE}</p>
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
      <div className="text-center text-xl mb-2 text-slate-700"><b>{LANDING_PAGE_TEXT.HEADING}</b></div>
      <p className="text-center text-slate-700 mb-4">{LANDING_PAGE_TEXT.TAGLINE}</p>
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

export default Header
