export type FieldDef = {
  name: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
};

export type Tool = {
  id: string;
  icon: string;
  label: string;
  description: string;
  color: string;
  type: "text" | "image";
  fields: FieldDef[];
  buildPrompt: (f: Record<string, string>) => string;
};

export const TOOLS: Tool[] = [
  {
    id: "blog",
    icon: "✍️",
    label: "Blog Writer",
    description: "Generuj artykuły z nagłówkami, intro i CTA",
    color: "#00ff88",
    type: "text",
    fields: [
      { name: "topic", label: "Temat artykułu", placeholder: "np. 10 trendów AI w 2025" },
      { name: "tone", label: "Ton", placeholder: "np. profesjonalny / luźny / inspirujący" },
      { name: "length", label: "Długość", placeholder: "np. krótki (500 słów) / długi (1500 słów)" },
    ],
    buildPrompt: (f) =>
      `Napisz artykuł blogowy na temat: "${f.topic}". Ton: ${f.tone || "profesjonalny"}. Długość: ${f.length || "średnia (800 słów)"}. Użyj nagłówków H2/H3, dodaj intro i CTA na końcu. Pisz po polsku.`,
  },
  {
    id: "marketing",
    icon: "📣",
    label: "Kampania Marketingowa",
    description: "Plan kampanii od A do Z z budżetem i KPI",
    color: "#ff6b35",
    type: "text",
    fields: [
      { name: "product", label: "Produkt / Usługa", placeholder: "np. kurs online o AI" },
      { name: "audience", label: "Grupa docelowa", placeholder: "np. przedsiębiorcy 30–45 lat" },
      { name: "budget", label: "Budżet", placeholder: "np. 2000 PLN miesięcznie" },
      { name: "goal", label: "Cel kampanii", placeholder: "np. 100 zapisów na webinar" },
    ],
    buildPrompt: (f) =>
      `Stwórz szczegółowy plan kampanii marketingowej dla: "${f.product}". Grupa docelowa: ${f.audience}. Budżet: ${f.budget || "nie określony"}. Cel: ${f.goal}. Uwzględnij: kanały (Meta/Google/organik), harmonogram, kluczowe komunikaty, KPI i podział budżetu. Pisz po polsku.`,
  },
  {
    id: "social",
    icon: "📱",
    label: "Social Media Copy",
    description: "Posty na IG, LinkedIn, Facebook, TikTok",
    color: "#a855f7",
    type: "text",
    fields: [
      { name: "platform", label: "Platforma", placeholder: "np. Instagram / LinkedIn / TikTok" },
      { name: "subject", label: "O czym post?", placeholder: "np. launch nowego produktu" },
      { name: "cta", label: "CTA", placeholder: "np. kup teraz / zapisz się" },
    ],
    buildPrompt: (f) =>
      `Napisz 3 warianty posta na ${f.platform || "Instagram"} na temat: "${f.subject}". CTA: ${f.cta || "skontaktuj się"}. Każdy wariant inny styl (emocjonalny / faktyczny / storytelling). Dodaj hashtaggi. Pisz po polsku.`,
  },
  {
    id: "seo",
    icon: "🔍",
    label: "SEO Optimizer",
    description: "Meta tagi, słowa kluczowe, struktura strony",
    color: "#facc15",
    type: "text",
    fields: [
      { name: "url_topic", label: "Temat strony", placeholder: "np. sklep z odzieżą sportową" },
      { name: "keywords", label: "Główne słowa kluczowe", placeholder: "np. odzież sportowa, legginsy" },
    ],
    buildPrompt: (f) =>
      `Stwórz kompletną strategię SEO dla strony: "${f.url_topic}". Słowa kluczowe: ${f.keywords}. Uwzględnij: title tag, meta description, H1/H2, 20 long-tail keywords, schemat linkowania. Pisz po polsku.`,
  },
  {
    id: "email",
    icon: "📧",
    label: "Email Marketing",
    description: "Sekwencje maili, newsletter, cold outreach",
    color: "#38bdf8",
    type: "text",
    fields: [
      { name: "type", label: "Typ emaila", placeholder: "np. onboarding / newsletter / cold outreach" },
      { name: "brand", label: "Marka / Produkt", placeholder: "np. platforma SaaS" },
      { name: "goal", label: "Cel emaila", placeholder: "np. aktywacja użytkownika / sprzedaż" },
    ],
    buildPrompt: (f) =>
      `Napisz sekwencję 3 emaili typu "${f.type || "onboarding"}" dla: "${f.brand}". Cel: ${f.goal}. Każdy email: subject line (3 warianty), preheader, treść, CTA. Pisz po polsku.`,
  },
  {
    id: "product",
    icon: "🛍️",
    label: "Opis Produktu",
    description: "Opisy do Etsy, Allegro, sklepu online",
    color: "#f472b6",
    type: "text",
    fields: [
      { name: "product", label: "Nazwa produktu", placeholder: "np. ręcznie robiona świeczka sojowa" },
      { name: "features", label: "Cechy / zalety", placeholder: "np. naturalny wosk, 40h palenia" },
      { name: "platform", label: "Platforma", placeholder: "np. Etsy / Allegro / własny sklep" },
    ],
    buildPrompt: (f) =>
      `Napisz opis produktu dla: "${f.product}" na ${f.platform || "Etsy"}. Cechy: ${f.features}. Uwzględnij: tytuł, intro, bullet points, sekcję dla kogo, FAQ, tagi. Pisz po polsku.`,
  },
  {
    id: "imagine",
    icon: "🎨",
    label: "Image Generator",
    description: "Generuj obrazy AI przez FLUX Schnell",
    color: "#fb923c",
    type: "image",
    fields: [
      { name: "prompt", label: "Opis obrazu (EN)", placeholder: "np. futuristic city at night, neon lights, cyberpunk" },
      { name: "style", label: "Styl (opcjonalnie)", placeholder: "np. photorealistic / oil painting / anime / watercolor" },
    ],
    buildPrompt: (f) => f.prompt,
  },
];
