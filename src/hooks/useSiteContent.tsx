import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_CONTENT, SiteContent, CONTENT_KEY } from "@/lib/siteDefaults";

interface Ctx {
  content: SiteContent;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteContentCtx = createContext<Ctx>({
  content: DEFAULT_CONTENT,
  loading: true,
  refresh: async () => {},
});

export const SiteContentProvider = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("site_content")
      .select("data")
      .eq("key", CONTENT_KEY)
      .maybeSingle();

    if (!error && data?.data) {
      // Merge com defaults para tolerar campos ausentes
      setContent({ ...DEFAULT_CONTENT, ...(data.data as Partial<SiteContent>) });
    } else {
      setContent(DEFAULT_CONTENT);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <SiteContentCtx.Provider value={{ content, loading, refresh: load }}>
      {children}
    </SiteContentCtx.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentCtx);
