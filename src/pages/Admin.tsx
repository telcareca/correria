import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Save, Trash2, Plus, Upload, Loader2, Image as ImageIcon, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_CONTENT, SiteContent, CONTENT_KEY, ProductDetail } from "@/lib/siteDefaults";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const Admin = () => {
  const { content: loaded, refresh, loading: ctxLoading } = useSiteContent();
  const [form, setForm] = useState<SiteContent>(DEFAULT_CONTENT);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | "seller" | null>(null);

  useEffect(() => {
    if (!ctxLoading) setForm(loaded);
  }, [ctxLoading, loaded]);

  const update = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    setForm((p) => ({ ...p, [key]: value }));

  const updateDetail = (i: number, key: keyof ProductDetail, value: string) => {
    const next = [...form.details];
    next[i] = { ...next[i], [key]: value };
    update("details", next);
  };
  const addDetail = () => update("details", [...form.details, { label: "", value: "" }]);
  const removeDetail = (i: number) =>
    update("details", form.details.filter((_, idx) => idx !== i));

  const updatePhoto = (i: number, value: string) => {
    const next = [...form.photos];
    next[i] = value;
    update("photos", next);
  };
  const addPhoto = () => update("photos", [...form.photos, ""]);
  const removePhoto = (i: number) =>
    update("photos", form.photos.filter((_, idx) => idx !== i));

  const uploadFile = async (file: File): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("site-images").upload(path, file, {
      upsert: false,
      contentType: file.type,
    });
    if (error) {
      toast.error("Falha no upload: " + error.message);
      return null;
    }
    const { data } = supabase.storage.from("site-images").getPublicUrl(path);
    return data.publicUrl;
  };

  const handlePhotoUpload = async (i: number, file: File) => {
    setUploadingIndex(i);
    const url = await uploadFile(file);
    if (url) updatePhoto(i, url);
    setUploadingIndex(null);
  };

  const handleSellerUpload = async (file: File) => {
    setUploadingIndex("seller");
    const url = await uploadFile(file);
    if (url) update("sellerPhoto", url);
    setUploadingIndex(null);
  };

  const handleAddPhotoUpload = async (file: File) => {
    setUploadingIndex(form.photos.length);
    const url = await uploadFile(file);
    if (url) update("photos", [...form.photos, url]);
    setUploadingIndex(null);
  };

  const save = async () => {
    setSaving(true);
    // Limpa fotos vazias
    const cleaned: SiteContent = {
      ...form,
      photos: form.photos.filter((p) => p.trim().length > 0),
      details: form.details.filter((d) => d.label.trim() || d.value.trim()),
    };
    const { error } = await supabase
      .from("site_content")
      .upsert({ key: CONTENT_KEY, data: cleaned as never }, { onConflict: "key" });
    setSaving(false);
    if (error) {
      toast.error("Erro ao salvar: " + error.message);
    } else {
      toast.success("Alterações salvas!");
      await refresh();
    }
  };

  const resetToDefaults = () => {
    if (confirm("Restaurar todos os campos para o conteúdo padrão? (Você ainda precisa clicar em Salvar)")) {
      setForm(DEFAULT_CONTENT);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="font-bold text-lg flex-1">Painel Admin</h1>
          <Button variant="outline" size="sm" onClick={resetToDefaults}>
            <RotateCcw size={14} className="mr-1" /> Padrão
          </Button>
          <Button onClick={save} disabled={saving} size="sm">
            {saving ? <Loader2 size={14} className="mr-1 animate-spin" /> : <Save size={14} className="mr-1" />}
            Salvar
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8 pb-24">
        {/* Produto */}
        <section className="bg-card border border-border rounded-lg p-5 space-y-4">
          <h2 className="font-bold text-lg">Produto</h2>
          <div className="space-y-2">
            <Label>Título</Label>
            <Input value={form.title} onChange={(e) => update("title", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea
              rows={10}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>
        </section>

        {/* Preço */}
        <section className="bg-card border border-border rounded-lg p-5 space-y-4">
          <h2 className="font-bold text-lg">Preço & Cupom</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Preço (texto exibido)</Label>
              <Input value={form.priceLabel} onChange={(e) => update("priceLabel", e.target.value)} placeholder="R$ 750" />
            </div>
            <div className="space-y-2">
              <Label>Parcelamento</Label>
              <Input value={form.installments} onChange={(e) => update("installments", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Código do cupom</Label>
              <Input value={form.couponCode} onChange={(e) => update("couponCode", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Desconto exibido</Label>
              <Input value={form.couponDiscount} onChange={(e) => update("couponDiscount", e.target.value)} placeholder="R$ 50 OFF" />
            </div>
          </div>
        </section>

        {/* Fotos */}
        <section className="bg-card border border-border rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Fotos do produto</h2>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleAddPhotoUpload(f);
                  e.target.value = "";
                }}
              />
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                <Plus size={14} /> Adicionar foto
              </span>
            </label>
          </div>

          {form.photos.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma foto. Adicione pelo menos uma.</p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {form.photos.map((url, i) => (
              <div key={i} className="border border-border rounded-lg overflow-hidden bg-muted/30">
                <div className="aspect-square bg-muted flex items-center justify-center relative">
                  {url ? (
                    <img src={url} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon size={32} className="text-muted-foreground" />
                  )}
                  {uploadingIndex === i && (
                    <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                      <Loader2 className="animate-spin" />
                    </div>
                  )}
                </div>
                <div className="p-2 space-y-2">
                  <Input
                    value={url}
                    onChange={(e) => updatePhoto(i, e.target.value)}
                    placeholder="URL da imagem"
                    className="text-xs h-8"
                  />
                  <div className="flex gap-1">
                    <label className="flex-1 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handlePhotoUpload(i, f);
                          e.target.value = "";
                        }}
                      />
                      <span className="w-full inline-flex items-center justify-center gap-1 text-xs h-8 border border-border rounded-md hover:bg-muted">
                        <Upload size={12} /> Trocar
                      </span>
                    </label>
                    <button
                      onClick={() => removePhoto(i)}
                      className="h-8 px-2 border border-border rounded-md hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Detalhes */}
        <section className="bg-card border border-border rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Detalhes (tabela)</h2>
            <button onClick={addDetail} className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
              <Plus size={14} /> Adicionar linha
            </button>
          </div>
          <div className="space-y-2">
            {form.details.map((d, i) => (
              <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <Input value={d.label} onChange={(e) => updateDetail(i, "label", e.target.value)} placeholder="Rótulo" />
                <Input value={d.value} onChange={(e) => updateDetail(i, "value", e.target.value)} placeholder="Valor" />
                <button onClick={() => removeDetail(i)} className="h-10 px-3 border border-border rounded-md hover:bg-destructive hover:text-destructive-foreground">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Localização */}
        <section className="bg-card border border-border rounded-lg p-5 space-y-4">
          <h2 className="font-bold text-lg">Localização</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Bairro</Label>
              <Input value={form.neighborhood} onChange={(e) => update("neighborhood", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Cidade / UF / CEP</Label>
              <Input value={form.city} onChange={(e) => update("city", e.target.value)} />
            </div>
          </div>
        </section>

        {/* Vendedora */}
        <section className="bg-card border border-border rounded-lg p-5 space-y-4">
          <h2 className="font-bold text-lg">Vendedora</h2>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-muted border border-border relative shrink-0">
              {form.sellerPhoto && <img src={form.sellerPhoto} alt="Vendedora" className="w-full h-full object-cover" />}
              {uploadingIndex === "seller" && (
                <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                  <Loader2 size={20} className="animate-spin" />
                </div>
              )}
            </div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleSellerUpload(f);
                  e.target.value = "";
                }}
              />
              <span className="inline-flex items-center gap-1 text-sm font-semibold border border-border px-3 py-2 rounded-md hover:bg-muted">
                <Upload size={14} /> Trocar foto
              </span>
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={form.sellerName} onChange={(e) => update("sellerName", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>URL da foto (opcional)</Label>
              <Input value={form.sellerPhoto} onChange={(e) => update("sellerPhoto", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Último acesso</Label>
              <Input value={form.sellerLastSeen} onChange={(e) => update("sellerLastSeen", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Na OLX desde</Label>
              <Input value={form.sellerSince} onChange={(e) => update("sellerSince", e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>URL do perfil OLX</Label>
              <Input value={form.sellerProfileUrl} onChange={(e) => update("sellerProfileUrl", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Vendas concluídas</Label>
              <Input value={form.salesCompleted} onChange={(e) => update("salesCompleted", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Vendas canceladas</Label>
              <Input value={form.salesCanceled} onChange={(e) => update("salesCanceled", e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Tempo médio de despacho</Label>
              <Input value={form.averageDispatch} onChange={(e) => update("averageDispatch", e.target.value)} />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <Button onClick={save} disabled={saving} size="lg">
            {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
            Salvar todas as alterações
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Admin;
