import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { LogOut } from "lucide-react";
import { DarmanLogo, LanguageSwitcher, useLanguage } from "@/lib/language";

function translateNavLabel(label, t) {
  const map = {
    dashboard: "dashboard", appointments: "appointments", doctors: "doctors",
    patients: "patients", profile: "profile", reviews: "reviews", posts: "posts",
    "care coordination": "careCoordination", payments: "payments", users: "users",
    "find doctor": "findDoctor", "medical profile": "medicalProfile",
    "my profile": "profile", "doctor approvals": "doctorApprovals",
    "doctor posts": "doctorPosts", "care requests": "careRequests",
  };
  const key = label.toLowerCase().trim();
  return map[key] ? t(map[key]) : label;
}

export function AppShell({ children, requiredRole, nav = [], title }) {
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const portalLabel = role === "patient"
    ? t("patientPortal")
    : role === "doctor"
      ? t("doctorPortal")
      : t("adminPortal");

  useEffect(() => {
    if (!loading && !user && requiredRole) void navigate({ to: `/auth/${requiredRole}` });
  }, [loading, user, requiredRole, navigate]);

  const handleSignOut = async () => { await signOut(); await navigate({ to: "/" }); };

  if (loading || (!user && requiredRole)) {
    return <div className="darman-shell-loading"><div className="darman-loader" /><p>{t("loading")}</p></div>;
  }

  if (requiredRole && role !== requiredRole) {
    return <div className="darman-shell-loading"><div className="darman-auth-card max-w-md text-center"><DarmanLogo /><h1 className="mt-5 text-xl font-black">{t("accessDenied")}</h1><p className="mt-2 text-sm text-[#68827f]">{t("wrongAccountText")}</p><button onClick={handleSignOut} className="darman-btn darman-btn-primary mt-5">{t("signOut")}</button></div></div>;
  }

  const translatedTitle = translateNavLabel(title, t);

  return (
    <div className="darman-dashboard min-h-screen">
      <header className="darman-dashboard-nav sticky top-0 z-40">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" aria-label={t("homeLinkLabel")}><DarmanLogo small compact /></Link>
          <nav className="hidden gap-1 lg:flex" aria-label={t("navigation")}>
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="darman-dashboard-link" activeProps={{ className: "darman-dashboard-link darman-dashboard-link-active" }}>
                {translateNavLabel(n.label, t)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="max-w-[84px] px-2 sm:max-w-none sm:px-3" />
            <button onClick={handleSignOut} className="darman-btn darman-btn-ghost"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">{t("signOut")}</span></button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-[#d9eeea] px-4 py-2 lg:hidden" aria-label={t("navigation")}>
          {nav.map((n) => <Link key={n.to} to={n.to} className="darman-dashboard-link whitespace-nowrap" activeProps={{ className: "darman-dashboard-link darman-dashboard-link-active whitespace-nowrap" }}>{translateNavLabel(n.label, t)}</Link>)}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {title && <div className="mb-7"><span className="text-xs font-black uppercase tracking-[.18em] text-[#ff6b57]">{portalLabel} {t("portalSuffix")}</span><h1 className="mt-2 text-3xl font-black tracking-tight text-[#083b3a]">{translatedTitle}</h1></div>}
        {children}
      </main>
    </div>
  );
}

