import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/doctor")({
    component: DoctorLayout,
});
function DoctorLayout() {
    const { t } = useLanguage();
    return (<AppShell requiredRole="doctor" title="" nav={[
        { to: "/doctor", label: t("dashboard") },
        { to: "/doctor/appointments", label: t("appointments") },
        { to: "/doctor/profile", label: t("my_profile") },
        { to: "/doctor/posts", label: t("posts") },
        { to: "/doctor/care-coordination", label: t("care_requests") },
    ]}><Outlet /></AppShell>);
}

