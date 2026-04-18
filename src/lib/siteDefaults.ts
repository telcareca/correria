// Conteúdo padrão (fallback) que reflete exatamente a versão original do site.
// Quando não há registro no banco, esses valores são exibidos.

export interface ProductDetail {
  label: string;
  value: string;
}

export interface SiteContent {
  // Produto
  title: string;
  description: string;
  details: ProductDetail[];

  // Galeria
  photos: string[];

  // Preço
  priceLabel: string;        // ex: "R$ 750"
  installments: string;      // ex: "3x sem juros de R$ 250,00"
  couponCode: string;        // ex: "QUERO50"
  couponDiscount: string;    // ex: "R$ 50 OFF"

  // Localização
  neighborhood: string;
  city: string;

  // Vendedora
  sellerName: string;
  sellerPhoto: string;
  sellerLastSeen: string;
  sellerSince: string;
  sellerProfileUrl: string;
  salesCompleted: string;
  salesCanceled: string;
  averageDispatch: string;
}

export const DEFAULT_CONTENT: SiteContent = {
  title: "Nintendo Switch V2 NOVO – Completo na Caixa",
  description: `Nintendo Switch V2 NOVO – Completo na Caixa

Foi presente de aniversário para o meu filho, está praticamente sem uso, novinho mesmo. Mas estou precisando levantar dinheiro urgente para pagar contas, então estou vendendo

✔️ Sem detalhes
✔️ Completo com todos acessórios
✔️ Pouquíssimo uso
✔️ Funcionando perfeitamente

🎮 Acompanha jogos: Mario, Zelda e Pokémon

💰 Valor: R$ 750,00`,
  details: [
    { label: "Categoria", value: "Consoles De Vídeo Game" },
    { label: "Marca do Console", value: "Nintendo" },
    { label: "Modelo", value: "Nintendo Switch" },
    { label: "Condição", value: "Novo" },
    { label: "Características", value: "Inclui Cabos, Inclui Caixa, Inclui Controles, Inclui Jogos" },
    { label: "Aceita trocas", value: "Não" },
  ],
  photos: [
    "/switch-main.jpg",
    "/switch-photo2.jpg",
    "/switch-photo3.jpg",
    "/switch-photo4.jpg",
    "/switch-photo5.jpg",
  ],
  priceLabel: "R$ 750",
  installments: "3x sem juros de R$ 250,00",
  couponCode: "QUERO50",
  couponDiscount: "R$ 50 OFF",
  neighborhood: "Vila Cruzeiro",
  city: "São Paulo, SP, 04726010",
  sellerName: "Neuza",
  sellerPhoto: "/images/neuza.jpg",
  sellerLastSeen: "Último acesso há 21 min",
  sellerSince: "Na OLX desde outubro de 2013",
  sellerProfileUrl: "https://conta.olx.com.br/acesso?action_type=FAVORITES&list_id=1494050970",
  salesCompleted: "01",
  salesCanceled: "00",
  averageDispatch: "20 horas",
};

export const CONTENT_KEY = "main";
