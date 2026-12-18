import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AlertTriangle, ArrowLeft, HeartPulse } from "lucide-react";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/doctor/prescription/$id")({
    component: WriteRx,
});
const db = supabase;
function WriteRx() {
    const { t } = useLanguage();
    const { id } = Route.useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [diagnosis, setDiagnosis] = useState("");
    const [medicine, setMedicine] = useState("");
    const [instructions, setInstructions] = useState("");
    const [followUp, setFollowUp] = useState("");
    const [saving, setSaving] = useState(false);
    const { data: appt } = useQuery({
        queryKey: ["appt-rx", id],
        enabled: !!user,
        queryFn: async () => {
            const { data: a } = await db.from("appointments").select("*").eq("id", id).maybeSingle();
            if (!a)
                return null;
            const { data: p } = await db
                .from("profiles")
                .select("full_name")
                .eq("id", a.patient_id)
                .maybeSingle();
            const { data: med } = await db
                .from("patient_medical_info")
                .select("*")
                .eq("patient_id", a.patient_id)
                .maybeSingle();
            return { ...a, patient: p, medical: med };
        },
    });
    useEffect(() => {
        if (!user)
            return;
        db.from("prescriptions")
            .select("*")
            .eq("appointment_id", id)
            .maybeSingle()
            .then(({ data }) => {
            if (data) {
                setDiagnosis(data.diagnosis);
                setMedicine(data.medicine);
                setInstructions(data.instructions || "");
                setFollowUp(data.follow_up_notes || "");
            }
        });
    }, [id, user]);
    const submit = async (e) => {
        e.preventDefault();
        if (!user || !appt)
            return;
        setSaving(true);
        const { error } = await db.from("prescriptions").insert({
            appointment_id: appt.id,
            doctor_id: user.id,
            patient_id: appt.patient_id,
            diagnosis,
            medicine,
            instructions: instructions || null,
            follow_up_notes: followUp || null,
        });
        if (error) {
            setSaving(false);
            return toast.error(error.message);
        }
        await db.from("appointments").update({ status: "completed" }).eq("id", appt.id);
        await db.from("payments").update({ status: "paid" }).eq("appointment_id", appt.id);
        setSaving(false);
        toast.success(t("prescription_submitted_appointment_completed"));
        navigate({ to: "/doctor" });
    };
    return (<AppShell requiredRole="doctor" title="" nav={[{ to: "/doctor", label: t("dashboard") }]}>
      <div className="mx-auto max-w-2xl">
        <Link to="/doctor" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4"/> {t("back")}
        </Link>
        <h1 className="mb-1 text-3xl font-bold tracking-tight">{t("write_prescription")}</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          {t("patient")}: {appt?.patient?.full_name || "—"} · {appt?.appointment_date}
        </p>
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-start gap-3">
            <AlertTriangle className="mt-1 h-5 w-5 text-warning"/>
            <div>
              <CardTitle>{t("patient_allergies_medical_info")}</CardTitle>
              <CardDescription>{t("review_before_prescribing")}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Medical label={t("allergies")} value={appt?.medical?.allergies} urgent/>
            <Medical label={t("current_medications")} value={appt?.medical?.current_medications}/>
            <Medical label={t("chronic_conditions")} value={appt?.medical?.chronic_conditions}/>
            <Medical label={t("medical_notes")} value={appt?.medical?.medical_notes}/>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("visit_details")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label>{t("diagnosis")}</Label>
                <Input required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}/>
              </div>
              <div className="space-y-1.5">
                <Label>{t("prescription_medicine")}</Label>
                <Textarea rows={3} required value={medicine} onChange={(e) => setMedicine(e.target.value)} placeholder={t("prescription_medicine_placeholder")}/>
              </div>
              <div className="space-y-1.5">
                <Label>{t("instructions")}</Label>
                <Textarea rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)}/>
              </div>
              <div className="space-y-1.5">
                <Label>{t("follow_up_notes")}</Label>
                <Textarea rows={2} value={followUp} onChange={(e) => setFollowUp(e.target.value)}/>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? t("submitting") : t("submit_prescription")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>);
}
function Medical({ label, value, urgent = false, }) {
    const { t } = useLanguage();
    return (<div className={`rounded-xl border p-3 ${urgent && value ? "border-warning/40 bg-warning/10" : "bg-background"}`}>
      <div className="mb-1 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <HeartPulse className="h-3.5 w-3.5"/> {label}
      </div>
      <div className="text-sm">{value || t("not_added")}</div>
    </div>);
}

