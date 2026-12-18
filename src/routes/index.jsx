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
  { icon: Video, title: "Online Consultation", dari: "مشاوره آنلاین" },
  { icon: Stethoscope, title: "Find a Doctor", dari: "جستجوی داکتر" },
  { icon: CalendarDays, title: "Book Appointment", dari: "رزرو نوبت" },
  { icon: Pill, title: "E-Prescription", dari: "نسخه الکترونیکی" },
  { icon: HeartPulse, title: "Follow-up Care", dari: "پیگیری تداوی" },
  { icon: FlaskConical, title: "Lab & Diagnostics", dari: "آزمایش و تشخیص" },
];

const demoDoctors = [
  { name: "Dr. Laila Haidari", specialty: "Internal Medicine", rating: "4.9", status: "Online" },
  { name: "Dr. Farid Rahimi", specialty: "Cardiology", rating: "4.8", status: "Online" },
  { name: "Dr. Sara Noori", specialty: "Pediatrics", rating: "4.8", status: "Online" },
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
          <Link to="/" aria-label="DARMAN home" className="shrink-0">
            <DarmanLogo small />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold text-[#173c3b] lg:flex">
            <a href="#services" className="darman-nav-link">Services</a>
            <a href="#doctors" className="darman-nav-link">Doctors</a>
            <a href="#how" className="darman-nav-link">How it works</a>
            <a href="#portals" className="darman-nav-link">Portals</a>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:block" />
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
              Trusted digital healthcare
            </span>

            <div className="mt-7 flex items-end gap-3">
              <h1 className="text-5xl font-black leading-[.92] tracking-[-.055em] text-[#063f3e] sm:text-6xl lg:text-7xl">
                DARMAN
              </h1>
              <span className="pb-1 text-3xl font-black text-[#0e9f8d] sm:text-4xl">درمان</span>
            </div>

            <h2 className="mt-5 max-w-xl text-2xl font-extrabold leading-tight text-[#173c3b] sm:text-3xl">
              Your trusted telehealth partner.
            </h2>
            <p className="mt-5 max-w-2xl text-base font-medium leading-8 text-[#456463] sm:text-lg">
              Consult verified doctors, book appointments, manage prescriptions, and keep your healthcare organized in one secure platform.
            </p>

            <form onSubmit={submitSearch} className="darman-search mt-8 max-w-2xl">
              <Search className="h-5 w-5 shrink-0 text-[#0e9f8d]" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Find a doctor, specialty, or condition..."
                className="min-w-0 flex-1 bg-transparent py-3 text-sm font-semibold text-[#173c3b] outline-none placeholder:text-[#71908e]"
              />
              <button className="darman-btn darman-btn-primary shrink-0" type="submit">
                Find Doctor
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-3">
              <TrustChip icon={Video} label="Online consultation" />
              <TrustChip icon={ShieldCheck} label="Safe & confidential" />
              <TrustChip icon={CheckCircle2} label="Verified doctors" />
            </div>
          </div>

          <div className="relative mx-auto h-[540px] w-full max-w-[580px]">
            <div className="darman-phone">
              <div className="darman-phone-top">
                <DarmanLogo small compact />
                <span className="darman-online-dot">Online</span>
              </div>

              <div className="darman-video-face">
                <div className="darman-doctor-avatar">
                  <Stethoscope className="h-16 w-16" />
                </div>
                <p className="mt-4 text-xl font-black">Dr. Farid Rahimi</p>
                <p className="text-sm font-semibold text-[#52716f]">Internal Medicine</p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <PhoneAction icon={Video} label="Video" />
                <PhoneAction icon={MessageCircleHeart} label="Chat" />
                <PhoneAction icon={CalendarDays} label="Visit" coral />
              </div>
            </div>

            <FloatingCard className="left-0 top-10 rotate-[-7deg]" icon={Pill} label="E-Prescription" />
            <FloatingCard className="right-0 top-5 rotate-[6deg]" icon={HeartPulse} label="Follow-up" coral />
            <FloatingCard className="bottom-12 left-2 rotate-[5deg]" icon={CalendarDays} label="Appointments" />
            <FloatingCard className="bottom-6 right-0 rotate-[-5deg]" icon={ShieldCheck} label="Protected" />
          </div>
        </div>

        <div className="relative mx-auto -mb-10 max-w-5xl px-4 sm:px-6">
          <div className="darman-stats">
            <Stat value="24/7" label="Healthcare access" icon={HeartPulse} />
            <Stat value="3" label="Connected portals" icon={Users} />
            <Stat value="Secure" label="Health records" icon={ShieldCheck} />
            <Stat value="Fast" label="Appointment flow" icon={CalendarDays} />
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Our services" title="Healthcare, closer to you" text="A connected experience for appointments, consultations, prescriptions, and follow-up." />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {services.map(({ icon: Icon, title, dari }, index) => (
            <article key={title} className={`darman-service-card ${index === 0 ? "darman-service-featured" : ""}`}>
              <div className="darman-icon-cube"><Icon className="h-6 w-6" /></div>
              <h3 className="mt-4 text-sm font-black">{title}</h3>
              <p className="mt-1 text-xs font-bold opacity-65">{dari}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="doctors" className="darman-section-tint py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionTitle eyebrow="Meet our doctors" title="Trusted care from verified professionals" />
            <Link to="/auth/patient" className="darman-btn darman-btn-ghost">View all doctors <ArrowRight className="h-4 w-4" /></Link>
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
                      <h3 className="font-black text-[#123f3d]">{doctor.name}</h3>
                      <p className="mt-1 text-sm font-semibold text-[#68827f]">{doctor.specialty}</p>
                    </div>
                    <span className="darman-status">{doctor.status}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-black text-[#ff6b57]">★ {doctor.rating}</span>
                    <Link to="/auth/patient" className="text-sm font-black text-[#0e9f8d] hover:underline">Book now</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="How it works" title="Four simple steps to care" />
        <div className="mt-10 grid gap-5 md:grid-cols-4">
          <Step number="01" icon={Users} title="Create account" text="Choose the patient or doctor portal and create your profile." />
          <Step number="02" icon={Search} title="Find a doctor" text="Search by specialty, experience, location, and availability." />
          <Step number="03" icon={CalendarDays} title="Book appointment" text="Select a time and submit your consultation request." />
          <Step number="04" icon={Video} title="Get care" text="Consult, receive prescriptions, and continue follow-up care." />
        </div>
      </section>

      <section id="portals" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="darman-portal-wrap">
          <div>
            <span className="darman-badge"><Sparkles className="h-4 w-4" /> One platform, three experiences</span>
            <h2 className="mt-5 max-w-xl text-3xl font-black tracking-tight text-[#083b3a] sm:text-4xl">Choose your DARMAN portal</h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <PortalCard to="/auth/patient" icon={HeartPulse} title="Patient Portal" text="Book visits and manage your care." />
            <PortalCard to="/auth/doctor" icon={Stethoscope} title="Doctor Portal" text="Manage appointments and patients." />
            <PortalCard to="/auth/admin" icon={ShieldCheck} title="Admin Portal" text="Manage platform operations." />
          </div>
        </div>
      </section>

      <footer className="darman-footer">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <DarmanLogo small />
            <p className="mt-3 max-w-md text-sm font-medium text-white/65">DARMAN — درمان · Modern digital healthcare for patients and providers.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/auth/patient" className="darman-btn darman-btn-light">Patient</Link>
            <Link to="/auth/doctor" className="darman-btn darman-btn-coral">Doctor</Link>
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
