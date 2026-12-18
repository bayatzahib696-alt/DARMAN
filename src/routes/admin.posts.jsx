import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Newspaper, Trash2 } from "lucide-react";
import { translateStatus } from "@/lib/constants";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/admin/posts")({
    component: AdminPosts,
});
const db = supabase;
function AdminPosts() {
    const { t } = useLanguage();
    const qc = useQueryClient();
    const { data: posts } = useQuery({
        queryKey: ["admin-doctor-posts"],
        queryFn: async () => {
            const { data } = await db.from("doctor_posts").select("*").order("created_at", { ascending: false });
            if (!data?.length)
                return [];
            const doctorIds = [...new Set(data.map((p) => p.doctor_id))];
            const { data: profiles } = await db.from("profiles").select("id, full_name, email").in("id", doctorIds);
            const map = new Map((profiles ?? []).map((p) => [p.id, p]));
            return data.map((p) => ({ ...p, doctor: map.get(p.doctor_id) }));
        },
    });
    const updateStatus = async (id, status) => {
        const { error } = await db.from("doctor_posts").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
        if (error)
            return toast.error(error.message);
        toast.success(t("post_status_updated"));
        qc.invalidateQueries({ queryKey: ["admin-doctor-posts"] });
    };
    const remove = async (id) => {
        const { error } = await db.from("doctor_posts").delete().eq("id", id);
        if (error)
            return toast.error(error.message);
        toast.success(t("post_removed"));
        qc.invalidateQueries({ queryKey: ["admin-doctor-posts"] });
    };
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("doctor_posts")}</h1>
        <p className="text-muted-foreground">{t("review_hide_doctor_posts")}</p>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center gap-2"><Newspaper className="h-5 w-5"/><CardTitle>{t("all_posts")}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {posts?.length ? posts.map((post) => (<article key={post.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">{t("doctorTitlePrefix")} {post.doctor?.full_name || post.doctor?.email || t("doctor")} · {new Date(post.created_at).toLocaleString()}</div>
                  {post.image_url && <img src={post.image_url} alt={t("post_image")} className="my-3 max-h-48 w-full rounded-lg object-cover"/>}
                  <h3 className="font-semibold">{post.title}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{post.content}</p>
                </div>
                <div className="flex gap-2">
                  <Select value={post.status} onValueChange={(v) => updateStatus(post.id, v)}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="published">{translateStatus("published", t)}</SelectItem><SelectItem value="draft">{translateStatus("draft", t)}</SelectItem><SelectItem value="hidden">{translateStatus("hidden", t)}</SelectItem></SelectContent>
                  </Select>
                  <Button size="icon" variant="outline" aria-label={t("remove_post")} onClick={() => remove(post.id)}><Trash2 className="h-4 w-4"/></Button>
                </div>
              </div>
            </article>)) : <p className="text-sm text-muted-foreground">{t("no_posts_yet")}</p>}
        </CardContent>
      </Card>
    </div>);
}

