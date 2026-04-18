-- Tabela de conteúdo do site (key/value JSON)
CREATE TABLE public.site_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

-- Leitura pública
CREATE POLICY "Public can read site_content"
ON public.site_content FOR SELECT
USING (true);

-- Escrita pública (admin sem autenticação, conforme escolha do usuário)
CREATE POLICY "Public can insert site_content"
ON public.site_content FOR INSERT
WITH CHECK (true);

CREATE POLICY "Public can update site_content"
ON public.site_content FOR UPDATE
USING (true);

CREATE POLICY "Public can delete site_content"
ON public.site_content FOR DELETE
USING (true);

-- Função para timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_site_content_updated_at
BEFORE UPDATE ON public.site_content
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Bucket público para imagens
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-images', 'site-images', true);

-- Políticas storage
CREATE POLICY "Public can view site-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'site-images');

CREATE POLICY "Public can upload to site-images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'site-images');

CREATE POLICY "Public can update site-images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'site-images');

CREATE POLICY "Public can delete site-images"
ON storage.objects FOR DELETE
USING (bucket_id = 'site-images');