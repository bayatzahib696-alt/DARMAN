import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { statusColor, translateStatus } from "@/lib/constants";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/admin/appointments")({ component: AdminAppts });
function AdminAppts() {
    const { t } = useLanguage();
    const { data } = useQuery({
        queryKey: ["admin-appts"],
        queryFn: async () => {
            const { data: a } = await supabase.from("appointments").select("*").order("created_at", { ascending: false });
            if (!a?.length)
                return [];
            const ids = [...new Set(a.flatMap((x) => [x.patient_id, x.doctor_id]))];
            const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", ids);
            const m = new Map((p ?? []).map((x) => [x.id, x]));
            return a.map((x) => ({ ...x, patient: m.get(x.patient_id), doctor: m.get(x.doctor_id) }));
        },
    });
    return (<div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">{t("appointments")}</h1>
      <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 text-left">{t("patient")}</th><th className="px-4 py-3 text-left">{t("doctor")}</th><th className="px-4 py-3 text-left">{t("when")}</th><th className="px-4 py-3 text-left">{t("status")}</th></tr></thead>
        <tbody>{(data ?? []).map((a) => (<tr key={a.id} className="border-t">
            <td className="px-4 py-3">{a.patient?.full_name || "—"}</td>
            <td className="px-4 py-3">{t("doctorTitlePrefix")} {a.doctor?.full_name || "—"}</td>
            <td className="px-4 py-3">{a.appointment_date} {a.appointment_time?.toString().slice(0, 5)}</td>
            <td className="px-4 py-3"><span className={`rounded-full border px-2 py-0.5 text-xs capitalize ${statusColor[a.status]}`}>{translateStatus(a.status, t)}</span></td>
          </tr>))}</tbody>
      </table></div></CardContent></Card>
    </div>);
}

