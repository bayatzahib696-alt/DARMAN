import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { fmtAFN, statusColor, translateStatus } from "@/lib/constants";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/admin/payments")({ component: AdminPayments });
function AdminPayments() {
    const { t } = useLanguage();
    const { data } = useQuery({
        queryKey: ["admin-pay"],
        queryFn: async () => {
            const { data: p } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
            if (!p?.length)
                return [];
            const ids = [...new Set(p.flatMap((x) => [x.patient_id, x.doctor_id]))];
            const { data: profs } = await supabase.from("profiles").select("id, full_name").in("id", ids);
            const m = new Map((profs ?? []).map((x) => [x.id, x]));
            return p.map((x) => ({ ...x, patient: m.get(x.patient_id), doctor: m.get(x.doctor_id) }));
        },
    });
    const total = (data ?? []).filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0);
    return (<div className="space-y-6">
      <div className="flex items-end justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("payments")}</h1>
        <div className="text-right"><div className="text-xs text-muted-foreground">{t("total_revenue")}</div><div className="text-2xl font-bold">{fmtAFN(total)}</div></div>
      </div>
      <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 text-left">{t("patient")}</th><th className="px-4 py-3 text-left">{t("doctor")}</th><th className="px-4 py-3 text-left">{t("amount")}</th><th className="px-4 py-3 text-left">{t("method")}</th><th className="px-4 py-3 text-left">{t("status")}</th></tr></thead>
        <tbody>{(data ?? []).map((p) => (<tr key={p.id} className="border-t">
            <td className="px-4 py-3">{p.patient?.full_name || "—"}</td>
            <td className="px-4 py-3">{t("doctorTitlePrefix")} {p.doctor?.full_name || "—"}</td>
            <td className="px-4 py-3 font-medium">{fmtAFN(p.amount)}</td>
            <td className="px-4 py-3 capitalize">{p.payment_method === "cash" ? t("payment_method_cash") : p.payment_method || "—"}</td>
            <td className="px-4 py-3"><span className={`rounded-full border px-2 py-0.5 text-xs capitalize ${statusColor[p.status]}`}>{translateStatus(p.status, t)}</span></td>
          </tr>))}</tbody>
      </table></div></CardContent></Card>
    </div>);
}

