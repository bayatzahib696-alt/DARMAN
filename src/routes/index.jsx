import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FlaskConical,
  HeartPulse,
  MessageCircleHeart,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";
import { DarmanLogo, LanguageSwitcher, useLanguage } from "@/lib/language";
import { useState } from "react";

export const Route = createFileRoute("/")({ component: HomePage });

const services = [
  { icon: Video, title: "serviceOnlineConsultation" },
  { icon: Stethoscope, title: "serviceFindDoctor" },
  { icon: CalendarDays, title: "serviceBookAppointment" },
  { icon: Pill, title: "serviceEPrescription" },
  { icon: HeartPulse, title: "serviceFollowUp" },
  { icon: FlaskConical, title: "serviceLabDiagnostics" },
];

const demoDoctors = [
  { name: "Laila Haidari", specialty: "specialtyInternalMedicine", rating: "4.9" },
  { name: "Farid Rahimi", specialty: "specialtyCardiology", rating: "4.8" },
  { name: "Sara Noori", specialty: "specialtyPediatrics", rating: "4.8" },
];

function HomePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const submitSearch = (event) => {
    event.preventDefault();
    void navigate({ to: "/patient/doctors", search: { q: searchTerm } });
  };

  return (
    <main className="darman-site min-h-screen overflow-x-hidden">
      <header className="darman-nav sticky top-0 z-50">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label={t("homeLinkLabel")} className="shrink-0">
            <DarmanLogo small compact />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold text-[#173c3b] lg:flex">
            <a href="#services" className="darman-nav-link">{t("homeNavServices")}</a>
            <a href="#doctors" className="darman-nav-link">{t("homeNavDoctors")}</a>
            <a href="#how" className="darman-nav-link">{t("homeNavHow")}</a>
            <a href="#portals" className="darman-nav-link">{t("homeNavPortals")}</a>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher className="max-w-[84px] px-2 sm:max-w-none sm:px-3" />
            <Link to="/auth/patient" className="darman-btn darman-btn-ghost hidden sm:inline-flex">
              {t("signIn")}
            </Link>
            <Link to="/auth/patient" className="darman-btn darman-btn-primary">
              {t("signup")}
            </Link>
          </div>
        </div>
      </header>

      <section className="darman-hero relative">
        <div className="darman-orb darman-orb-a" />
        <div className="darman-orb darman-orb-b" />

        <div className="relative mx-auto grid min-h-[680px] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.02fr_.98fr] lg:px-8">
          <div className="relative z-10">
            <span className="darman-badge">
              <ShieldCheck className="h-4 w-4" />
              {t("homeTrustedBadge")}
            </span>

            <div className="mt-7 flex items-end gap-3">
              <h1 className="text-5xl font-black leading-[.92] tracking-[-.055em] text-[#063f3e] sm:text-6xl lg:text-7xl">
                DARMAN
              </h1>
              <span className="pb-1 text-3xl font-black text-[#0e9f8d] sm:text-4xl">درمان</span>
            </div>

            <h2 className="mt-5 max-w-xl text-2xl font-extrabold leading-tight text-[#173c3b] sm:text-3xl">
              {t("heroTagline")}
            </h2>
            <p className="mt-5 max-w-2xl text-base font-medium leading-8 text-[#456463] sm:text-lg">
              {t("homeSubtitle")}
            </p>

            <form onSubmit={submitSearch} className="darman-search mt-8 max-w-2xl">
              <Search className="h-5 w-5 shrink-0 text-[#0e9f8d]" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={t("homeSearchPlaceholder")}
                className="min-w-0 flex-1 bg-transparent py-3 text-sm font-semibold text-[#173c3b] outline-none placeholder:text-[#71908e]"
              />
              <button className="darman-btn darman-btn-primary shrink-0" type="submit">
                {t("findDoctor")}
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-3">
              <TrustChip icon={Video} label={t("onlineConsultation")} />
              <TrustChip icon={ShieldCheck} label={t("safeConfidential")} />
              <TrustChip icon={CheckCircle2} label={t("verifiedDoctorsChip")} />
            </div>
          </div>

          <div className="relative mx-auto h-[540px] w-full max-w-[580px]">
            <div className="darman-phone">
              <div className="darman-phone-top">
                <DarmanLogo small compact />
                <span className="darman-online-dot">{t("status_online")}</span>
              </div>

              <div className="darman-video-face">
                <div className="darman-doctor-avatar">
                  <Stethoscope className="h-16 w-16" />
                </div>
                <p className="mt-4 text-xl font-black">{t("doctorTitlePrefix")} Farid Rahimi</p>
                <p className="text-sm font-semibold text-[#52716f]">{t("specialtyInternalMedicine")}</p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <PhoneAction icon={Video} label={t("videoAction")} />
                <PhoneAction icon={MessageCircleHeart} label={t("chatAction")} />
                <PhoneAction icon={CalendarDays} label={t("visitAction")} coral />
              </div>
            </div>

            <FloatingCard className="left-0 top-10 rotate-[-7deg]" icon={Pill} label={t("serviceEPrescription")} />
            <FloatingCard className="right-0 top-5 rotate-[6deg]" icon={HeartPulse} label={t("followUpStep")} coral />
            <FloatingCard className="bottom-12 left-2 rotate-[5deg]" icon={CalendarDays} label={t("appointments")} />
            <FloatingCard className="bottom-6 right-0 rotate-[-5deg]" icon={ShieldCheck} label={t("protected")} />
          </div>
        </div>

        <div className="relative mx-auto -mb-10 max-w-5xl px-4 sm:px-6">
          <div className="darman-stats">
            <Stat value="24/7" label={t("healthcareAccess")} icon={HeartPulse} />
            <Stat value="3" label={t("connectedPortals")} icon={Users} />
            <Stat value={t("secure")} label={t("healthRecords")} icon={ShieldCheck} />
            <Stat value={t("fast")} label={t("appointmentFlow")} icon={CalendarDays} />
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionTitle eyebrow={t("ourServices")} title={t("healthcareCloser")} text={t("servicesIntro")} />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {services.map(({ icon: Icon, title }, index) => (
            <article key={title} className={`darman-service-card ${index === 0 ? "darman-service-featured" : ""}`}>
              <div className="darman-icon-cube"><Icon className="h-6 w-6" /></div>
              <h3 className="mt-4 text-sm font-black">{t(title)}</h3>
            </article>
          ))}
        </div>
      </section>

      <section id="doctors" className="darman-section-tint py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionTitle eyebrow={t("meetDoctors")} title={t("trustedCare")} />
            <Link to="/auth/patient" className="darman-btn darman-btn-ghost">{t("viewAllDoctors")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {demoDoctors.map((doctor, index) => (
              <article key={doctor.name} className="darman-doctor-card">
                <div className={`darman-avatar-gradient darman-avatar-${index + 1}`}>
                  <Stethoscope className="h-9 w-9" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-[#123f3d]">{t("doctorTitlePrefix")} {doctor.name}</h3>
                      <p className="mt-1 text-sm font-semibold text-[#68827f]">{t(doctor.specialty)}</p>
                    </div>
                    <span className="darman-status">{t("status_online")}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-black text-[#ff6b57]">★ {doctor.rating}</span>
                    <Link to="/auth/patient" className="text-sm font-black text-[#0e9f8d] hover:underline">{t("bookNow")}</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow={t("howTitle")} title={t("fourSteps")} />
        <div className="mt-10 grid gap-5 md:grid-cols-4">
          <Step number="01" icon={Users} title={t("createAccountStep")} text={t("createAccountStepText")} />
          <Step number="02" icon={Search} title={t("stepFindDoctor")} text={t("stepFindDoctorText")} />
          <Step number="03" icon={CalendarDays} title={t("stepBookAppointment")} text={t("stepBookAppointmentText")} />
          <Step number="04" icon={Video} title={t("stepGetCare")} text={t("stepGetCareText")} />
        </div>
      </section>

      <section id="portals" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="darman-portal-wrap">
          <div>
            <span className="darman-badge"><Sparkles className="h-4 w-4" /> {t("onePlatformThreeExperiences")}</span>
            <h2 className="mt-5 max-w-xl text-3xl font-black tracking-tight text-[#083b3a] sm:text-4xl">{t("choosePortal")}</h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <PortalCard to="/auth/patient" icon={HeartPulse} title={t("patientPortalTitle")} text={t("patientPortalDescription")} />
            <PortalCard to="/auth/doctor" icon={Stethoscope} title={t("doctorPortalTitle")} text={t("doctorPortalDescription")} />
            <PortalCard to="/auth/admin" icon={ShieldCheck} title={t("adminPortalTitle")} text={t("adminPortalDescription")} />
          </div>
        </div>
      </section>

      <footer className="darman-footer">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <DarmanLogo small />
            <p className="mt-3 max-w-md text-sm font-medium text-white/65">{t("footerDescription")}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/auth/patient" className="darman-btn darman-btn-light">{t("patientPortal")}</Link>
            <Link to="/auth/doctor" className="darman-btn darman-btn-coral">{t("doctorPortal")}</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function TrustChip({ icon: Icon, label }) {
  return <span className="darman-trust-chip"><Icon className="h-4 w-4" />{label}</span>;
}
function FloatingCard({ icon: Icon, label, className = "", coral = false }) {
  return <div className={`darman-floating-card absolute ${className} ${coral ? "darman-floating-coral" : ""}`}><Icon className="h-6 w-6" /><span>{label}</span></div>;
}
function PhoneAction({ icon: Icon, label, coral = false }) {
  return <div className={`rounded-2xl p-3 text-center text-xs font-black shadow-inner ${coral ? "bg-[#ff6b57] text-white" : "bg-[#dcf7f1] text-[#087f73]"}`}><Icon className="mx-auto mb-2 h-5 w-5" />{label}</div>;
}
function Stat({ value, label, icon: Icon }) {
  return <div className="darman-stat"><div className="darman-stat-icon"><Icon className="h-5 w-5" /></div><div><strong>{value}</strong><span>{label}</span></div></div>;
}
function SectionTitle({ eyebrow, title, text }) {
  return <div className="max-w-2xl"><span className="text-xs font-black uppercase tracking-[.18em] text-[#ff6b57]">{eyebrow}</span><h2 className="mt-3 text-3xl font-black tracking-tight text-[#083b3a] sm:text-4xl">{title}</h2>{text && <p className="mt-4 leading-7 text-[#5d7774]">{text}</p>}</div>;
}
function Step({ number, icon: Icon, title, text }) {
  return <article className="darman-step"><span className="darman-step-number">{number}</span><div className="darman-icon-cube"><Icon className="h-6 w-6" /></div><h3 className="mt-5 font-black text-[#123f3d]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#68827f]">{text}</p></article>;
}
function PortalCard({ to, icon: Icon, title, text }) {
  return <Link to={to} className="darman-portal-card"><div className="darman-icon-cube"><Icon className="h-6 w-6" /></div><div><h3 className="font-black">{title}</h3><p className="mt-1 text-sm opacity-65">{text}</p></div><ArrowRight className="ml-auto h-5 w-5" /></Link>;
}
