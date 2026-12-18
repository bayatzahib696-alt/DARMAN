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
import { useState } from "react";
import { toast } from "sonner";
import { Newspaper, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { translateStatus } from "@/lib/constants";
export const Route = createFileRoute("/doctor/posts")({
    component: DoctorPosts,
});
const db = supabase;
function DoctorPosts() {
    const { t } = useLanguage();
    const { user } = useAuth();
    const qc = useQueryClient();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [status, setStatus] = useState("published");
    const [saving, setSaving] = useState(false);
    const { data: posts } = useQuery({
        queryKey: ["doctor-posts", user?.id],
        enabled: !!user,
        queryFn: async () => {
            const { data } = await db.from("doctor_posts").select("*").eq("doctor_id", user.id).order("created_at", { ascending: false });
            return data ?? [];
        },
    });
    const createPost = async (e) => {
        e.preventDefault();
        if (!user)
            return;
        if (!title.trim() || !content.trim())
            return toast.error(t("title_content_required"));
        setSaving(true);
        const { error } = await db.from("doctor_posts").insert({
            doctor_id: user.id,
            title,
            content,
            image_url: imageUrl || null,
            status,
        });
        setSaving(false);
        if (error)
            return toast.error(error.message);
        toast.success(t("post_saved"));
        setTitle("");
        setContent("");
        setImageUrl("");
        setStatus("published");
        qc.invalidateQueries({ queryKey: ["doctor-posts"] });
    };
    const updateStatus = async (id, nextStatus) => {
        const { error } = await db.from("doctor_posts").update({ status: nextStatus, updated_at: new Date().toISOString() }).eq("id", id);
        if (error)
            return toast.error(error.message);
        toast.success(t("post_updated"));
        qc.invalidateQueries({ queryKey: ["doctor-posts"] });
    };
    const removePost = async (id) => {
        const { error } = await db.from("doctor_posts").delete().eq("id", id);
        if (error)
            return toast.error(error.message);
        toast.success(t("post_deleted"));
        qc.invalidateQueries({ queryKey: ["doctor-posts"] });
    };
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("doctor_posts")}</h1>
        <p className="text-muted-foreground">{t("doctor_posts_description")}</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start gap-3">
          <Newspaper className="mt-1 h-5 w-5 text-primary"/>
          <div><CardTitle>{t("create_post")}</CardTitle><CardDescription>{t("posts_public_profile_description")}</CardDescription></div>
        </CardHeader>
        <CardContent>
          <form onSubmit={createPost} className="space-y-4">
            <Field label={t("title")}><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("post_title_placeholder")}/></Field>
            <Field label={t("content")}><Textarea rows={5} value={content} onChange={(e) => setContent(e.target.value)} placeholder={t("post_content_placeholder")}/></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("image_url_optional")}><Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..."/></Field>
              <Field label={t("status")}><Select value={status} onValueChange={(v) => setStatus(v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="published">{translateStatus("published", t)}</SelectItem><SelectItem value="draft">{translateStatus("draft", t)}</SelectItem><SelectItem value="hidden">{translateStatus("hidden", t)}</SelectItem></SelectContent></Select></Field>
            </div>
            <Button type="submit" disabled={saving}>{saving ? t("saving") : t("create_post")}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("my_posts")}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {posts?.length ? posts.map((post) => (<article key={post.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  {post.image_url && <img src={post.image_url} alt={t("post_image")} className="mb-3 max-h-48 w-full rounded-lg object-cover"/>}
                  <h3 className="font-semibold">{post.title}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{post.content}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{t("status")}: {translateStatus(post.status, t)} · {new Date(post.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <Select value={post.status} onValueChange={(v) => updateStatus(post.id, v)}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="published">{translateStatus("published", t)}</SelectItem><SelectItem value="draft">{translateStatus("draft", t)}</SelectItem><SelectItem value="hidden">{translateStatus("hidden", t)}</SelectItem></SelectContent>
                  </Select>
                  <Button size="icon" variant="outline" aria-label={t("delete_post")} onClick={() => removePost(post.id)}><Trash2 className="h-4 w-4"/></Button>
                </div>
              </div>
            </article>)) : <p className="text-sm text-muted-foreground">{t("no_posts_yet")}</p>}
        </CardContent>
      </Card>
    </div>);
}
function Field({ label, children }) {
    return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}

