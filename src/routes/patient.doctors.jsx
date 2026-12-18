import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SPECIALTIES, fmtAFN, translateSpecialty, translateStatus } from "@/lib/constants";
import { Search, Stethoscope, Star, Languages, MapPin } from "lucide-react";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/patient/doctors")({
    component: PatientDoctorsRoute,
});
const db = supabase;
function PatientDoctorsRoute() {
    const pathname = useRouterState({
        select: (state) => state.location.pathname,
    });
    const cleanPath = pathname.replace(/\/+$/, "");
    if (cleanPath !== "/patient/doctors") {
        return <Outlet />;
    }
    return <FindDoctor />;
}
function FindDoctor() {
    const { t } = useLanguage();
    const [q, setQ] = useState(() => {
        const query = new URLSearchParams(window.location.search).get("q");
        return query ?? "";
    });
    const [spec, setSpec] = useState("all");
    const [city, setCity] = useState("all");
    const [online, setOnline] = useState("all");
    const { data: doctors = [], isLoading, error, } = useQuery({
        queryKey: ["doctors-approved-advanced"],
        queryFn: async () => {
            const { data: docs, error: docsError } = await db
                .from("doctors")
                .select("*")
                .eq("status", "approved");
            if (docsError) {
                console.error("Doctors load error:", docsError);
                throw docsError;
            }
            if (!docs?.length)
                return [];
            const userIds = docs.map((d) => d.user_id).filter(Boolean);
            const uniqueUserIds = Array.from(new Set(userIds));
            const { data: profs } = uniqueUserIds.length
                ? await db
                    .from("profiles")
                    .select("id, full_name, phone, email")
                    .in("id", uniqueUserIds)
                : { data: [] };
            const { data: reviews } = uniqueUserIds.length
                ? await db
                    .from("doctor_reviews")
                    .select("doctor_id, rating")
                    .in("doctor_id", uniqueUserIds)
                : { data: [] };
            const profMap = new Map((profs ?? []).map((p) => [p.id, p]));
            const ratingMap = new Map();
            for (const review of reviews ?? []) {
                const current = ratingMap.get(review.doctor_id) ?? {
                    total: 0,
                    count: 0,
                };
                current.total += Number(review.rating || 0);
                current.count += 1;
                ratingMap.set(review.doctor_id, current);
            }
            return docs.map((d) => {
                const rating = ratingMap.get(d.user_id);
                return {
                    ...d,
                    profile: profMap.get(d.user_id),
                    average_rating: rating?.count ? rating.total / rating.count : 0,
                    review_count: rating?.count ?? 0,
                };
            });
        },
    });
    const cities = useMemo(() => {
        const set = new Set((doctors ?? []).map((d) => d.city).filter(Boolean));
        return Array.from(set);
    }, [doctors]);
    const filtered = (doctors ?? []).filter((d) => {
        const name = d.profile?.full_name || "";
        const matchesQ = !q ||
            name.toLowerCase().includes(q.toLowerCase()) ||
            d.specialty?.toLowerCase().includes(q.toLowerCase());
        const matchesSpec = spec === "all" || d.specialty === spec;
        const matchesCity = city === "all" || d.city === city;
        const matchesOnline = online === "all" ||
            (online === "online" ? d.is_online : !d.is_online);
        return matchesQ && matchesSpec && matchesCity && matchesOnline;
    });
    if (isLoading) {
        return (<div className="py-12 text-center text-muted-foreground">
        {t("loading_doctors")}
      </div>);
    }
    if (error) {
        return (<div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive">
        {t("doctor_directory_load_error")}
      </div>);
    }
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("find_a_doctor")}</h1>
        <p className="text-muted-foreground">
          {t("doctor_directory_description")}
        </p>
      </div>

      <Card>
        <CardContent className="grid gap-3 pt-6 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
            <Input placeholder={t("doctor_search_placeholder")} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9"/>
          </div>

          <Select value={spec} onValueChange={setSpec}>
            <SelectTrigger>
              <SelectValue placeholder={t("specialty")}/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all_specialties")}</SelectItem>
              {SPECIALTIES.map((s) => (<SelectItem key={s} value={s}>
                  {translateSpecialty(s, t)}
                </SelectItem>))}
            </SelectContent>
          </Select>

          <Select value={online} onValueChange={setOnline}>
            <SelectTrigger>
              <SelectValue placeholder={t("status")}/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("online_or_offline")}</SelectItem>
              <SelectItem value="online">{t("online_now")}</SelectItem>
              <SelectItem value="offline">{translateStatus("offline", t)}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={city} onValueChange={setCity}>
            <SelectTrigger>
              <SelectValue placeholder={t("city")}/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all_cities")}</SelectItem>
              {cities.map((c) => (<SelectItem key={c} value={c}>
                  {c}
                </SelectItem>))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (<div className="rounded-xl border border-dashed p-12 text-center">
          <Stethoscope className="mx-auto h-10 w-10 text-muted-foreground"/>
          <p className="mt-3 text-muted-foreground">
            {t("no_doctors_match")}
          </p>
        </div>) : (<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => {
                const doctorProfileId = String(d.id || d.user_id);
                const bannerUrl = d.banner_url || d.banner_image_url;
                const doctorName = d.profile?.full_name || t("doctor");
                return (<Card key={doctorProfileId} className="overflow-hidden transition-shadow hover:shadow-md">
                <div className="h-20 bg-gradient-to-r from-primary to-accent">
                  {bannerUrl && (<img src={bannerUrl} alt={t("doctor_banner")} className="h-full w-full object-cover"/>)}
                </div>

                <CardContent className="p-5 pt-0">
                  <div className="-mt-8 flex items-start justify-between gap-3">
                    <div className="flex items-end gap-3">
                      <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border-4 border-background gradient-medical text-lg font-bold text-primary-foreground">
                        {d.profile_photo_url ? (<img src={d.profile_photo_url} alt={t("doctor_photo")} className="h-full w-full object-cover"/>) : (doctorName.charAt(0))}
                      </div>

                      <div className="pb-1">
                        <div className="font-semibold">{t("doctorTitlePrefix")} {doctorName}</div>
                        <div className="text-xs text-muted-foreground">
                          {translateSpecialty(d.specialty, t)}
                        </div>
                      </div>
                    </div>

                    <span className={`mt-8 rounded-full px-2 py-0.5 text-xs font-medium ${d.is_online
                        ? "bg-success/15 text-success"
                        : "bg-muted text-muted-foreground"}`}>
                      {translateStatus(d.is_online ? "online" : "offline", t)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <Info label={t("experience")} value={`${d.years_experience || 0} ${t("years_short")}`}/>

                    <Info label={t("fee")} value={fmtAFN(d.consultation_fee || 0)}/>

                    <Info icon={Star} label={t("rating")} value={d.average_rating
                        ? `${d.average_rating.toFixed(1)} (${d.review_count})`
                        : t("new")}/>

                    <Info icon={Languages} label={t("languages")} value={Array.isArray(d.languages)
                        ? d.languages.join(", ")
                        : d.languages || t("dari")}/>
                  </div>

                  {d.city && (<div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5"/>
                      {d.city}
                    </div>)}

                  <Button type="button" className="mt-4 w-full" onClick={() => {
                        window.location.href = `/patient/doctors/${doctorProfileId}`;
                    }}>
                    {t("view_profile")}
                  </Button>
                </CardContent>
              </Card>);
            })}
        </div>)}
    </div>);
}
function Info({ label, value, icon: Icon, }) {
    return (<div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {Icon && <Icon className="h-3.5 w-3.5"/>}
        {label}
      </div>
      <div className="line-clamp-1 font-medium">{value}</div>
    </div>);
}

