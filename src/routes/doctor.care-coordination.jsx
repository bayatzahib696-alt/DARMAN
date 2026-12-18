import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Building2, Send, Stethoscope } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { translateStatus } from "@/lib/constants";
export const Route = createFileRoute("/doctor/care-coordination")({
    component: CareCoordination,
});
const db = supabase;
function CareCoordination() {
    const { t } = useLanguage();
    const { user } = useAuth();
    const qc = useQueryClient();
    const [patientId, setPatientId] = useState("none");
    const [partnerType, setPartnerType] = useState("lab");
    const [partnerName, setPartnerName] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const { data: appointments } = useQuery({
        queryKey: ["doctor-care-patients", user?.id],
        enabled: !!user,
        queryFn: async () => {
            const { data: appts } = await db.from("appointments").select("*").eq("doctor_id", user.id).order("created_at", { ascending: false });
            const ids = [...new Set((appts ?? []).map((a) => a.patient_id))];
            if (!ids.length)
                return [];
            const { data: profiles } = await db.from("profiles").select("id, full_name, email").in("id", ids);
            const map = new Map((profiles ?? []).map((p) => [p.id, p]));
            return ids.map((id) => map.get(id)).filter(Boolean);
        },
    });
    const { data: requests } = useQuery({
        queryKey: ["partner-messages", user?.id],
        enabled: !!user,
        queryFn: async () => {
            const { data } = await db.from("partner_messages").select("*").eq("doctor_id", user.id).order("created_at", { ascending: false });
            if (!data?.length)
                return [];
            const patientIds = [...new Set(data.map((r) => r.patient_id).filter(Boolean))];
            const { data: profiles } = patientIds.length ? await db.from("profiles").select("id, full_name").in("id", patientIds) : { data: [] };
            const map = new Map((profiles ?? []).map((p) => [p.id, p]));
            return data.map((r) => ({ ...r, patient: map.get(r.patient_id) }));
        },
    });
    const counts = useMemo(() => {
        const list = requests ?? [];
        return {
            sent: list.filter((r) => r.status === "sent").length,
            reviewed: list.filter((r) => r.status === "reviewed").length,
            completed: list.filter((r) => r.status === "completed").length,
        };
    }, [requests]);
    const createRequest = async (e) => {
        e.preventDefault();
        if (!user)
            return;
        if (!message.trim())
            return toast.error(t("write_message_request"));
        setSaving(true);
        const { error } = await db.from("partner_messages").insert({
            doctor_id: user.id,
            patient_id: patientId === "none" ? null : patientId,
            partner_type: partnerType,
            partner_name: partnerName || null,
            message,
            status: "sent",
        });
        setSaving(false);
        if (error)
            return toast.error(error.message);
        toast.success(t("care_request_sent"));
        setPatientId("none");
        setPartnerName("");
        setMessage("");
        qc.invalidateQueries({ queryKey: ["partner-messages"] });
    };
    const updateStatus = async (id, status) => {
        const { error } = await db.from("partner_messages").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
        if (error)
            return toast.error(error.message);
        toast.success(t("request_updated"));
        qc.invalidateQueries({ queryKey: ["partner-messages"] });
    };
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("care_coordination")}</h1>
        <p className="text-muted-foreground">{t("doctor_care_coordination_description")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric icon={Send} label={translateStatus("sent", t)} value={counts.sent}/>
        <Metric icon={Building2} label={translateStatus("reviewed", t)} value={counts.reviewed}/>
        <Metric icon={Stethoscope} label={translateStatus("completed", t)} value={counts.completed}/>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("new_request")}</CardTitle><CardDescription>{t("coordinate_healthcare_partners")}</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={createRequest} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={t("patient")}><Select value={patientId} onValueChange={setPatientId}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">{t("no_patient_general")}</SelectItem>{appointments?.map((p) => <SelectItem key={p.id} value={p.id}>{p.full_name || p.email}</SelectItem>)}</SelectContent></Select></Field>
              <Field label={t("partner_type")}><Select value={partnerType} onValueChange={(v) => setPartnerType(v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="lab">{t("partner_lab")}</SelectItem><SelectItem value="pharmacy">{t("partner_pharmacy")}</SelectItem><SelectItem value="clinic">{t("partner_clinic")}</SelectItem><SelectItem value="admin">{t("partner_admin")}</SelectItem><SelectItem value="other_doctor">{t("partner_other_doctor")}</SelectItem></SelectContent></Select></Field>
              <Field label={t("partner_name")}><Input value={partnerName} onChange={(e) => setPartnerName(e.target.value)} placeholder={t("partner_name_placeholder")}/></Field>
            </div>
            <Field label={t("message_request")}><Textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("care_message_placeholder")}/></Field>
            <Button type="submit" disabled={saving}>{saving ? t("sending") : t("send_request")}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("request_history")}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {requests?.length ? requests.map((request) => (<div key={request.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="font-semibold capitalize">{({ lab: t("partner_lab"), pharmacy: t("partner_pharmacy"), clinic: t("partner_clinic"), admin: t("partner_admin"), other_doctor: t("partner_other_doctor") })[request.partner_type] || request.partner_type.replace("_", " ")} {request.partner_name ? `· ${request.partner_name}` : ""}</div>
                  <div className="text-xs text-muted-foreground">{t("patient")}: {request.patient?.full_name || t("general")} · {new Date(request.created_at).toLocaleString()}</div>
                  <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{request.message}</p>
                </div>
                <Select value={request.status} onValueChange={(v) => updateStatus(request.id, v)}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="sent">{translateStatus("sent", t)}</SelectItem><SelectItem value="reviewed">{translateStatus("reviewed", t)}</SelectItem><SelectItem value="completed">{translateStatus("completed", t)}</SelectItem></SelectContent>
                </Select>
              </div>
            </div>)) : <p className="text-sm text-muted-foreground">{t("no_care_requests_yet")}</p>}
        </CardContent>
      </Card>
    </div>);
}
function Metric({ icon: Icon, label, value }) {
    return <Card><CardContent className="flex items-center gap-3 p-5"><div className="grid h-11 w-11 place-items-center rounded-lg gradient-medical"><Icon className="h-5 w-5 text-primary-foreground"/></div><div><div className="text-2xl font-bold">{value}</div><div className="text-xs text-muted-foreground">{label}</div></div></CardContent></Card>;
}
function Field({ label, children }) {
    return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}

