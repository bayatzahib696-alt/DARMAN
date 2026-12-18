import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { translateStatus } from "@/lib/constants";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/admin/care-coordination")({
    component: AdminCareCoordination,
});
const db = supabase;
function AdminCareCoordination() {
    const { t } = useLanguage();
    const qc = useQueryClient();
    const { data: requests } = useQuery({
        queryKey: ["admin-partner-messages"],
        queryFn: async () => {
            const { data } = await db.from("partner_messages").select("*").order("created_at", { ascending: false });
            if (!data?.length)
                return [];
            const ids = [...new Set(data.flatMap((r) => [r.doctor_id, r.patient_id]).filter(Boolean))];
            const { data: profiles } = await db.from("profiles").select("id, full_name, email").in("id", ids);
            const map = new Map((profiles ?? []).map((p) => [p.id, p]));
            return data.map((r) => ({ ...r, doctor: map.get(r.doctor_id), patient: map.get(r.patient_id) }));
        },
    });
    const updateStatus = async (id, status) => {
        const { error } = await db.from("partner_messages").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
        if (error)
            return toast.error(error.message);
        toast.success(t("request_updated"));
        qc.invalidateQueries({ queryKey: ["admin-partner-messages"] });
    };
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("care_coordination_requests")}</h1>
        <p className="text-muted-foreground">{t("admin_care_requests_description")}</p>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center gap-2"><Send className="h-5 w-5"/><CardTitle>{t("all_requests")}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {requests?.length ? requests.map((request) => (<div key={request.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="font-semibold capitalize">{({ lab: t("partner_lab"), pharmacy: t("partner_pharmacy"), clinic: t("partner_clinic"), admin: t("partner_admin"), other_doctor: t("partner_other_doctor") })[request.partner_type] || request.partner_type.replace("_", " ")} {request.partner_name ? `· ${request.partner_name}` : ""}</div>
                  <div className="text-xs text-muted-foreground">{t("doctor")}: {request.doctor?.full_name || request.doctor?.email || t("doctor")} · {t("patient")}: {request.patient?.full_name || t("general")} · {new Date(request.created_at).toLocaleString()}</div>
                  <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{request.message}</p>
                </div>
                <Select value={request.status} onValueChange={(v) => updateStatus(request.id, v)}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="sent">{translateStatus("sent", t)}</SelectItem><SelectItem value="reviewed">{translateStatus("reviewed", t)}</SelectItem><SelectItem value="completed">{translateStatus("completed", t)}</SelectItem></SelectContent>
                </Select>
              </div>
            </div>)) : <p className="text-sm text-muted-foreground">{t("no_requests_yet")}</p>}
        </CardContent>
      </Card>
    </div>);
}

