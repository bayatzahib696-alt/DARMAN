import { QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { DarmanLogo, LanguageProvider } from "@/lib/language";

function NotFoundComponent() {
  return <div className="darman-shell-loading"><div className="text-center"><DarmanLogo /><h1 className="mt-6 text-7xl font-black text-[#0e9f8d]">404</h1><h2 className="mt-4 text-xl font-black text-[#083b3a]">Page not found</h2><p className="mt-2 text-sm text-[#68827f]">The page you're looking for doesn't exist.</p><Link to="/" className="darman-btn darman-btn-primary mt-6">Go home</Link></div></div>;
}
function ErrorComponent({ error, reset }) {
  console.error(error);
  const router = useRouter();
  return <div className="darman-shell-loading"><div className="max-w-md text-center"><DarmanLogo /><h1 className="mt-6 text-xl font-black text-[#083b3a]">This page didn't load</h1><p className="mt-2 text-sm text-[#68827f]">Something went wrong. Try again or return home.</p><div className="mt-6 flex justify-center gap-2"><button onClick={() => { router.invalidate(); reset(); }} className="darman-btn darman-btn-primary">Try again</button><a href="/" className="darman-btn darman-btn-ghost">Go home</a></div></div></div>;
}
export const Route = createRootRouteWithContext()({ component: RootComponent, notFoundComponent: NotFoundComponent, errorComponent: ErrorComponent });
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return <LanguageProvider><QueryClientProvider client={queryClient}><Outlet /><Toaster richColors position="top-center" /></QueryClientProvider></LanguageProvider>;
}

