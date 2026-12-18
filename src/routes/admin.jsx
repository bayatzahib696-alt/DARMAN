import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/admin")({
    component: AdminLayout,
});
function AdminLayout() {
    const { t } = useLanguage();
    return (<AppShell requiredRole="admin" title="" nav={[
        { to: "/admin", label: t("dashboard") },
        { to: "/admin/doctors", label: t("doctor_approvals") },
        { to: "/admin/users", label: t("users") },
        { to: "/admin/appointments", label: t("appointments") },
        { to: "/admin/payments", label: t("payments") },
        { to: "/admin/posts", label: t("doctor_posts") },
        { to: "/admin/reviews", label: t("reviews") },
        { to: "/admin/care-coordination", label: t("care_requests") },
    ]}><Outlet /></AppShell>);
}

