import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/patient")({
    component: PatientLayout,
});
function PatientLayout() {
    const { t } = useLanguage();
    return (<AppShell requiredRole="patient" title="" nav={[
        { to: "/patient", label: t("dashboard") },
        { to: "/patient/doctors", label: t("find_doctor") },
        { to: "/patient/appointments", label: t("appointments") },
        { to: "/patient/prescriptions", label: t("prescriptions") },
        { to: "/patient/profile", label: t("medical_profile") },
    ]}><Outlet /></AppShell>);
}

