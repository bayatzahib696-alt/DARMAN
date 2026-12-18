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
  };
  const key = label.toLowerCase().trim();
  return map[key] ? t(map[key]) : label;
}

export function AppShell({ children, requiredRole, nav = [], title }) {
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    if (!loading && !user && requiredRole) void navigate({ to: `/auth/${requiredRole}` });
  }, [loading, user, requiredRole, navigate]);

  const handleSignOut = async () => { await signOut(); await navigate({ to: "/" }); };

  if (loading || (!user && requiredRole)) {
    return <div className="darman-shell-loading"><div className="darman-loader" /><p>{t("loading")}</p></div>;
  }

  if (requiredRole && role !== requiredRole) {
    return <div className="darman-shell-loading"><div className="darman-auth-card max-w-md text-center"><DarmanLogo /><h1 className="mt-5 text-xl font-black">Access denied</h1><p className="mt-2 text-sm text-[#68827f]">{t("wrongAccountText")}</p><button onClick={handleSignOut} className="darman-btn darman-btn-primary mt-5">{t("signOut")}</button></div></div>;
  }

  const translatedTitle = translateNavLabel(title, t);

  return (
    <div className="darman-dashboard min-h-screen">
      <header className="darman-dashboard-nav sticky top-0 z-40">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="DARMAN home"><DarmanLogo small /></Link>
          <nav className="hidden gap-1 md:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="darman-dashboard-link" activeProps={{ className: "darman-dashboard-link darman-dashboard-link-active" }}>
                {translateNavLabel(n.label, t)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:block" />
            <button onClick={handleSignOut} className="darman-btn darman-btn-ghost"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">{t("signOut")}</span></button>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-[#d9eeea] px-4 py-2 md:hidden">
          {nav.map((n) => <Link key={n.to} to={n.to} className="darman-dashboard-link whitespace-nowrap">{translateNavLabel(n.label, t)}</Link>)}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {title && <div className="mb-7"><span className="text-xs font-black uppercase tracking-[.18em] text-[#ff6b57]">{requiredRole} portal</span><h1 className="mt-2 text-3xl font-black tracking-tight text-[#083b3a]">{translatedTitle}</h1></div>}
        {children}
      </main>
    </div>
  );
}

