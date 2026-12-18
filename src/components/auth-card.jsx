import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getUserRole } from "@/hooks/use-auth";
import { SPECIALTIES, translateSpecialty } from "@/lib/constants";
import { DarmanLogo, LanguageSwitcher, useLanguage } from "@/lib/language";

function dashboardFor(role) { return `/${role}`; }

const portalOptions = [
  { role: "patient", to: "/auth/patient", label: "patientPortal" },
  { role: "doctor", to: "/auth/doctor", label: "doctorPortal" },
  { role: "admin", to: "/auth/admin", label: "adminPortal" },
];

const portalContent = {
  patient: { title: "patientPortalTitle", subtitle: "patientPortalSubtitle" },
  doctor: { title: "doctorPortalTitle", subtitle: "doctorPortalSubtitle" },
  admin: { title: "adminPortalTitle", subtitle: "adminPortalSubtitle" },
};

export function AuthCard({ role, allowSignup = true }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const content = portalContent[role] ?? portalContent.patient;
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPwd, setLoginPwd] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [cpwd, setCpwd] = useState("");
  const [specialty, setSpecialty] = useState(SPECIALTIES[0] || "General Physician");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [consultationFee, setConsultationFee] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!cleanEmail || !loginPwd) return setMessage(t("enterEmailPassword"));
    setLoading(true); setMessage(t("signingIn"));
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password: loginPwd });
      if (error) { console.error("[DARMAN AUTH]", error); setMessage(authErrorMessage(error)); return; }
      if (!data.session || !data.user) { setMessage(t("loginNoSession")); return; }
      const verifiedRole = await getUserRole(data.user.id);
      if (verifiedRole !== role) {
        await supabase.auth.signOut();
        setMessage(t("portalAccessDenied"));
        return;
      }
      await navigate({ to: dashboardFor(role) });
    } catch (error) {
      console.error("[DARMAN AUTH]", error);
      setMessage(error instanceof Error ? error.message : t("loginFailed"));
    } finally { setLoading(false); }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!fullName.trim()) return setMessage(t("enterFullName"));
    if (!email.trim()) return setMessage(t("enterEmail"));
    if (pwd !== cpwd) return setMessage(t("passwordsNotMatch"));
    if (pwd.length < 6) return setMessage(t("passwordLength"));
    if (role === "doctor" && (!licenseNumber.trim() || !consultationFee)) return setMessage(t("doctorDetailsRequired"));
    setLoading(true); setMessage(t("creatingAccount"));
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(), password: pwd,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: fullName.trim(), phone: phone.trim(), role,
            ...(role === "doctor" ? {
              specialty, license_number: licenseNumber.trim(),
              years_experience: yearsExperience || "0",
              consultation_fee: consultationFee || "0",
            } : {}),
          },
        },
      });
      if (error) { console.error("[DARMAN AUTH]", error); setMessage(authErrorMessage(error, t)); return; }
      if (!data.user) return setMessage(t("signupNoUser"));
      if (!data.session) return setMessage(t("signupConfirmation"));
      const verifiedRole = await getUserRole(data.user.id);
      if (verifiedRole !== role) {
        await supabase.auth.signOut();
        setMessage(t("portalAccessDenied"));
        return;
      }
      await navigate({ to: dashboardFor(role) });
    } catch (error) {
      console.error("[DARMAN AUTH]", error);
      setMessage(error instanceof Error ? error.message : t("signupFailed"));
    } finally { setLoading(false); }
  };

  return (
    <div className="darman-auth min-h-screen px-4 py-8 sm:py-12">
      <div className="darman-auth-orb darman-auth-orb-a" />
      <div className="darman-auth-orb darman-auth-orb-b" />
      <div className="relative z-10 mx-auto max-w-md">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-black text-[#315b58] hover:text-[#0e9f8d]"><ArrowLeft className="h-4 w-4" /> {t("goHome")}</Link>
          <LanguageSwitcher />
        </div>

        <div className="mb-6 flex justify-center"><DarmanLogo /></div>

        <div className="darman-auth-card">
          <div className="flex items-start gap-4">
            <div className="darman-icon-cube h-12 w-12 shrink-0"><LockKeyhole className="h-5 w-5" /></div>
            <div>
              <h1 className="text-2xl font-black text-[#083b3a]">{t(content.title)}</h1>
              <p className="mt-1 text-sm font-semibold leading-6 text-[#68827f]">{t(content.subtitle)}</p>
            </div>
          </div>

          <nav className="mt-5 grid grid-cols-3 gap-2" aria-label={t("selectPortal")}>
            {portalOptions.map((portal) => (
              <Link
                key={portal.role}
                to={portal.to}
                aria-current={role === portal.role ? "page" : undefined}
                className={`rounded-xl px-2 py-2.5 text-center text-xs font-black transition sm:text-sm ${
                  role === portal.role
                    ? "bg-[#0e9f8d] text-white shadow-[0_8px_18px_rgba(14,159,141,.2)]"
                    : "bg-white/70 text-[#54726f] hover:bg-white"
                }`}
              >
                {t(portal.label)}
              </Link>
            ))}
          </nav>

          <div className="mt-6 flex gap-2 rounded-2xl bg-[#e3f4f0] p-1.5">
            <ModeButton active={mode === "login"} onClick={() => { setMode("login"); setMessage(""); }}>{t("login")}</ModeButton>
            {allowSignup && <ModeButton active={mode === "signup"} onClick={() => { setMode("signup"); setMessage(""); }}>{t("signup")}</ModeButton>}
          </div>

          {message && <div role="status" aria-live="polite" className="mt-5 rounded-2xl border border-[#0e9f8d]/20 bg-[#dff7f1] px-4 py-3 text-sm font-bold text-[#123f3d]">{message}</div>}
          {role === "admin" && <p className="mt-3 text-xs font-semibold leading-5 text-[#68827f]">{t("adminLoginOnly")}</p>}

          {mode === "login" && (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <Field label={t("email")}><input className={inputClass} type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} /></Field>
              <Field label={t("password")}><input className={inputClass} type="password" required value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} /></Field>
              <SubmitButton loading={loading}>{loading ? t("signingIn") : t("signIn")}</SubmitButton>
            </form>
          )}

          {mode === "signup" && allowSignup && (
            <form onSubmit={handleSignup} className="mt-5 space-y-4">
              <Field label={t("fullName")}><input className={inputClass} required value={fullName} onChange={(e) => setFullName(e.target.value)} /></Field>
              <Field label={t("phoneNumber")}><input className={inputClass} required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+93 ..." /></Field>
              <Field label={t("email")}><input className={inputClass} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
              {role === "doctor" && <>
                <Field label={t("specialty")}><select className={inputClass} value={specialty} onChange={(e) => setSpecialty(e.target.value)}>{SPECIALTIES.map((s) => <option key={s} value={s}>{translateSpecialty(s, t)}</option>)}</select></Field>
                <Field label={t("licenseNumber")}><input className={inputClass} required value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} /></Field>
                <Field label={t("yearsExperience")}><input className={inputClass} type="number" min="0" value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value)} /></Field>
                <Field label={t("consultationFee")}><input className={inputClass} type="number" min="0" required value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} /></Field>
              </>}
              <Field label={t("password")}><input className={inputClass} type="password" required value={pwd} onChange={(e) => setPwd(e.target.value)} /></Field>
              <Field label={t("confirmPassword")}><input className={inputClass} type="password" required value={cpwd} onChange={(e) => setCpwd(e.target.value)} /></Field>
              <SubmitButton loading={loading}>{loading ? t("creatingAccount") : t("createAccount")}</SubmitButton>
            </form>
          )}

          <div className="mt-5 flex items-center gap-2 text-xs font-bold text-[#68827f]">
            <ShieldCheck className="h-4 w-4 text-[#0e9f8d]" />
            {t("protectedBy")}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) { return <label className="block"><span className="mb-1.5 block text-sm font-black text-[#315b58]">{label}</span>{children}</label>; }
function ModeButton({ active, onClick, children }) { return <button type="button" onClick={onClick} className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-black transition ${active ? "bg-[#0e9f8d] text-white shadow-[0_8px_18px_rgba(14,159,141,.24)]" : "text-[#54726f] hover:bg-white"}`}>{children}</button>; }
function SubmitButton({ loading, children }) { return <button type="submit" disabled={loading} className="darman-btn darman-btn-primary mt-1 w-full justify-center py-3.5 disabled:cursor-not-allowed disabled:opacity-60">{children}</button>; }
const inputClass = "darman-input h-12 w-full rounded-2xl px-4 text-sm font-semibold outline-none";

function authErrorMessage(error, t) {
  const candidate = error?.message ?? error;
  const rawMessage = typeof candidate === "string" ? candidate.trim() : "";
  const message = rawMessage.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return t("invalidCredentials");
  }
  if (message.includes("email not confirmed")) {
    return t("emailNotConfirmed");
  }
  if (message.includes("failed to fetch")) {
    return t("serviceUnavailable");
  }
  if (message.includes("already registered")) {
    return t("emailAlreadyRegistered");
  }
  return rawMessage || t("unknownAuthError");
}

