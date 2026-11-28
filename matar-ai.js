/* ═══════════════════════════════════════════════════════════════════════════
   مَطَر برو — matar-ai.js (المرحلة 9-ز / v95)
   محرك «مَطَر AI | Matar AI» — مساعد المحادثة الأرصادي الذكي المستقل
   ─────────────────────────────────────────────────────────────────────────
   الفلسفة المعمارية: Zero-Network / Zero-API-Key — محرك استنتاج محلي 100٪
   بجافاسكربت نقي لا يستدعي ChatGPT ولا Gemini ولا يحمل أي نموذج خارجي:
   كل التحليل يُشتق حتمياً من بيانات Open-Meteo المحمّلة أصلاً في التطبيق
   (النموذج النشط + الكاش المعزول لكل نموذج + جودة الهواء)، فصفر استهلاك
   باقة إضافية وصفر مفاتيح — والخصوصية كاملة لأن السؤال لا يترك الجهاز.

   المحتويات (بالترتيب):
     §1) حزمة اللغات السبع (7-Language I18N Pack)
         · AI_T: قاموس قوالب الردود التحليلية العشر + الشارات + الكبسولات
           + الأسئلة السريعة + أسئلة المتابعة (مفاتيح إنجليزية قصيرة).
         · AI_STATIC: تسميات الواجهة الثابتة (نصوص عربية كمفاتيح) تُحقن في
           I18N_EXTRA فور التحميل — فيلتقطها translateTree في app.js مع أي
           تبديل لغة (بما فيها مفتاحا navAi و dock_ai المطلوبان في المواصفة).
         · aiT(key, params): ترجمة قالب بمكان {x} حسب لغة الواجهة الحالية.
     §2) جسر البيانات الحية (Data Bridge)
         · ai95LoadWx(): state.wx الحي ← كاش localStorage المعزول لكل نموذج
           (matar:wx:lat:lon:modelKey) ← null — مع شارة النموذج اللاتينية.
         · ai95Now() · ai95WindowStats(): إحصاءات حتمية للنوافذ الزمنية
           (اليوم المتبقي · الليلة 18-06 · غداً · الأسبوع) من المصفوفة الساعية
           واليومية — نفس متغيرات adv94CollectFacts في v94.
     §3) محرك فهم اللغة (Multilingual + Egyptian Dialect Intent Engine)
         · aiNorm(): تطبيع عربي (تشكيل/تطويل/همزات/تاء مربوطة) ولاتيني.
         · 10 نوايا: clothing · travel · agriculture · drone · marine · rain ·
           wind_dust · temperature · uv_health · summary — بقاموس كلمات مفتاحية
           غني للفصحى والعامية المصرية والست لغات الأخرى، بأوزان تمييز
           للمفاهيم الحاسمة (درون/غبار/ريّ/بحر = 2) تمنع كلمات الخلفية المشتركة
           (شبورة/مطر) من خطف التصنيف.
         · استخراج الإطار الزمني: today (افتراضي) · tonight · tomorrow · week.
         · رد ترحيبي ذكي عند التحية + رد خلاصة موجه عند عدم التصنيف.
     §4) المحللات العشر (Analyzers) — كل نية تُرجع:
         { verdict: ok|warn|danger|info · chips[3-4] · text · follow[2-3] }
         بشارات الحكم الرباعية (مناسب #10B981 / تنبيه #F59E0B / تحذير
         #F43F5E / معلومة #38BDF8) وكبسولات الأرقام الحية التي استند إليها
         القرار — عتبات مشتقة من نواة v94 نفسها لاتساق الأحكام.
     §5) واجهة المحادثة (Chat UI) — DOM مقاوم للغياب (Node-testable):
         فقاعات مستخدم بتدرج التمييز الملكي، بطاقات رد زجاجية (ترويسة +
         شارة حكم + كبسولات + نص line-height 1.65 + أزرار متابعة سياقية)،
         مؤشر كتابة 180ms، شريط 6 أسئلة سريعة متكيف مع الجو واللغة،
         شريط حالة حي (المدينة + النموذج + الحرارة + مسح المحادثة)،
         وإرسال بـ Enter مع تمرير تلقائي وتركيز لطيف على الشاشات الواسعة.
     §6) الواجهة العامة window.MatarAI — { ask · onShow · refreshLang ·
         clear · engine } — يستدعيها showPage("ai") في app.js عبر حدث
         matar:tabchange + استدعاء مباشر، وتستمع للأحداث matar:data و
         matar:language فتتحدث لحظياً.

   ترتيب التحميل (index.html نهاية <body>):
     i18n.js → app.js → map.js → <script src="./matar-ai.js" defer> —
     مؤجل فلا يؤخر الإقلاع إطلاقاً، ويعمل بعد اكتمال المحرك والخرائط فيصل
     إلى كل الروابط المعجمية العامة (state · tr · tempText · MATAR_MODELS…)
     عبر النطاق المعجمي المشترك بين السكربتات الكلاسيكية.

   ملاحظات النشر: ارفع إصدار sw.js (مثل matar-pro-v95) وأضف "./matar-ai.js"
   إلى APP_SHELL — index.html و app.js و style.css كلها داخل APP_SHELL.
   ═══════════════════════════════════════════════════════════════════════════ */

"use strict";

(function (root) {

/* ═══════════════════════════════════════════════════════════════════════════
   §1) حزمة اللغات السبع — AI_T (قوالب المحرك) + AI_STATIC (واجهة ثابتة)
   ═══════════════════════════════════════════════════════════════════════════ */

/* لغة الواجهة الحالية: تُقرأ من currentLanguage في app.js (رابط معجمي مشترك)،
   وتسقط إلى override الاختبار ثم العربية — لا انكسار أبداً في أي بيئة */
function aiLang() {
  try { if (typeof currentLanguage === "string" && currentLanguage) return currentLanguage; } catch (e) { /* لا شيء */ }
  if (typeof root.__MATAR_AI_LANG === "string" && root.__MATAR_AI_LANG) return root.__MATAR_AI_LANG;
  return "ar";
}
function aiLocale() {
  const map = { ar: "ar-EG", en: "en-GB", fr: "fr-FR", de: "de-DE", es: "es-ES", pt: "pt-PT", it: "it-IT" };
  try {
    if (typeof activeLocale === "function") { const l = activeLocale(); if (l) return l; }
  } catch (e) { /* activeLocale من app.js — اختياري */ }
  return map[aiLang()] || "ar-EG";
}

/* ── القاموس الرئيسي: كل مفتاح يحمل اللغات السبع كاملة ── */
const AI_T = {

  /* شارات الحكم الرباعية (لونها في طبقة v95 من style.css) */
  v_ok:     { ar: "مناسب",  en: "Favorable", fr: "Favorable", de: "Günstig",     es: "Favorable",   pt: "Favorável",  it: "Favorevole" },
  v_warn:   { ar: "تنبيه",  en: "Caution",   fr: "Vigilance", de: "Achtung",     es: "Precaución",  pt: "Atenção",    it: "Attenzione" },
  v_danger: { ar: "تحذير",  en: "Warning",   fr: "Alerte",    de: "Warnung",     es: "Advertencia", pt: "Aviso",      it: "Avviso" },
  v_info:   { ar: "معلومة", en: "Info",      fr: "Info",      de: "Info",        es: "Info",        pt: "Info",       it: "Info" },

  /* الوحدات ونوافذ الزمن */
  u_kmh:      { ar: "كم/س", en: "km/h", fr: "km/h", de: "km/h", es: "km/h", pt: "km/h", it: "km/h" },
  u_mm:       { ar: "مم",   en: "mm",   fr: "mm",   de: "mm",   es: "mm",   pt: "mm",   it: "mm" },
  u_km:       { ar: "كم",   en: "km",   fr: "km",   de: "km",   es: "km",   pt: "km",   it: "km" },
  w_today:    { ar: "اليوم",       en: "today",       fr: "aujourd'hui", de: "heute",       es: "hoy",         pt: "hoje",        it: "oggi" },
  w_tonight:  { ar: "الليلة",      en: "tonight",     fr: "cette nuit",   de: "heute Nacht", es: "esta noche",  pt: "esta noite",  it: "stanotte" },
  w_tomorrow: { ar: "غداً",        en: "tomorrow",    fr: "demain",       de: "morgen",      es: "mañana",      pt: "amanhã",      it: "domani" },
  w_week:     { ar: "هذا الأسبوع", en: "this week",   fr: "cette semaine", de: "diese Woche", es: "esta semana", pt: "esta semana", it: "questa settimana" },

  /* تسميات كبسولات الأرقام الحية (Live Evidence Chips) */
  c_temp:  { ar: "الحرارة", en: "Temp", fr: "Temp.", de: "Temp.", es: "Temp.", pt: "Temp.", it: "Temp." },
  c_feels: { ar: "المحسوسة", en: "Feels like", fr: "Ressenti", de: "Gefühlt", es: "Sensación", pt: "Sensação", it: "Percepita" },
  c_gusts: { ar: "الهبّات", en: "Gusts", fr: "Rafales", de: "Böen", es: "Rachas", pt: "Rajadas", it: "Raffiche" },
  c_wind:  { ar: "الرياح", en: "Wind", fr: "Vent", de: "Wind", es: "Viento", pt: "Vento", it: "Vento" },
  c_prob:  { ar: "احتمال المطر", en: "Rain chance", fr: "Risque de pluie", de: "Regenrisiko", es: "Prob. de lluvia", pt: "Prob. de chuva", it: "Prob. pioggia" },
  c_mm:    { ar: "الكمية المتوقعة", en: "Expected amount", fr: "Cumul attendu", de: "Erwartete Menge", es: "Cantidad prevista", pt: "Quantidade prevista", it: "Quantità prevista" },
  c_vis:   { ar: "الرؤية", en: "Visibility", fr: "Visibilité", de: "Sicht", es: "Visibilidad", pt: "Visibilidade", it: "Visibilità" },
  c_hum:   { ar: "الرطوبة", en: "Humidity", fr: "Humidité", de: "Feuchte", es: "Humedad", pt: "Humidade", it: "Umidità" },
  c_uv:    { ar: "الأشعة UV", en: "UV index", fr: "Indice UV", de: "UV-Index", es: "Índice UV", pt: "Índice UV", it: "Indice UV" },
  c_cloud: { ar: "الغطاء السحابي", en: "Cloud cover", fr: "Nuages", de: "Bewölkung", es: "Nubosidad", pt: "Nebulosidade", it: "Nuvolosità" },
  c_soil:  { ar: "رطوبة التربة", en: "Soil moisture", fr: "Humidité du sol", de: "Bodenfeuchte", es: "Humedad del suelo", pt: "Humidade do solo", it: "Umidità del suolo" },
  c_et:    { ar: "التبخر المرجعي", en: "Reference ET", fr: "ET de référence", de: "Referenz-ET", es: "ET de referencia", pt: "ET de referência", it: "ET di riferimento" },
  c_pm10:  { ar: "الغبار PM10", en: "Dust PM10", fr: "Poussière PM10", de: "Staub PM10", es: "Polvo PM10", pt: "Poeira PM10", it: "Polveri PM10" },
  c_tmax:  { ar: "العظمى", en: "High", fr: "Max", de: "Max", es: "Máx", pt: "Máx", it: "Max" },
  c_tmin:  { ar: "الصغرى", en: "Low", fr: "Min", de: "Min", es: "Mín", pt: "Mín", it: "Min" },

  /* الأسئلة السريعة المقترحة (تتغير حسب اللغة والجو) */
  qp_summary: { ar: "أعطني ملخص الطقس الشامل", en: "Give me the full weather summary", fr: "Donne-moi le résumé météo complet", de: "Gib mir die komplette Wetterübersicht", es: "Dame el resumen completo del clima", pt: "Dá-me o resumo completo do tempo", it: "Dammi il riepilogo meteo completo" },
  qp_clothes: { ar: "ألبس إيه النهاردة؟", en: "What should I wear today?", fr: "Que dois-je porter aujourd'hui ?", de: "Was soll ich heute anziehen?", es: "¿Qué me pongo hoy?", pt: "O que devo vestir hoje?", it: "Cosa mi metto oggi?" },
  qp_travel:  { ar: "هل الجو مناسب للسفر غداً؟", en: "Is tomorrow good for traveling?", fr: "Est-ce bon pour voyager demain ?", de: "Ist morgen gutes Reisewetter?", es: "¿Mañana es buen día para viajar?", pt: "Amanhã é bom dia para viajar?", it: "Domani è buon giorno per viaggiare?" },
  qp_irrig:   { ar: "أروي الأرض اليوم أم هناك مطر؟", en: "Should I irrigate today or is rain coming?", fr: "Dois-je arroser aujourd'hui ou va-t-il pleuvoir ?", de: "Soll ich heute bewässern oder kommt Regen?", es: "¿Riego hoy o viene lluvia?", pt: "Rego hoje ou vem chuva?", it: "Innaffio oggi o arriva pioggia?" },
  qp_drone:   { ar: "هل الرياح مناسبة للدرون؟", en: "Are the winds fine for drone flying?", fr: "Le vent est-il bon pour le drone ?", de: "Passt der Wind für Drohnenflüge?", es: "¿El viento es bueno para el dron?", pt: "O vento está bom para o drone?", it: "Il vento va bene per il drone?" },
  qp_dust:    { ar: "ما حالة الغبار والشبورة اليوم؟", en: "How are dust and fog today?", fr: "Comment sont poussière et brouillard aujourd'hui ?", de: "Wie ist Staub und Nebel heute?", es: "¿Cómo están el polvo y la niebla hoy?", pt: "Como estão a poeira e o nevoeiro hoje?", it: "Come sono polvere e nebbia oggi?" },
  qp_rain:    { ar: "هل ينزل مطر النهاردة؟", en: "Will it rain today?", fr: "Va-t-il pleuvoir aujourd'hui ?", de: "Regnet es heute?", es: "¿Lloverá hoy?", pt: "Vai chover hoje?", it: "Pioverà oggi?" },
  qp_run:     { ar: "أفضل وقت للجري اليوم؟", en: "Best time for a run today?", fr: "Meilleur moment pour courir aujourd'hui ?", de: "Beste Laufzeit heute?", es: "¿Mejor hora para correr hoy?", pt: "Melhor hora para correr hoje?", it: "Miglior ora per correre oggi?" },
  qp_week:    { ar: "ما ملخص الأسبوع القادم؟", en: "What's the outlook for the coming week?", fr: "Quel est le résumé de la semaine à venir ?", de: "Wie wird das Wetter in der kommenden Woche?", es: "¿Cómo se ve la próxima semana?", pt: "Como estará a próxima semana?", it: "Come sarà la prossima settimana?" },

  /* أزرار المتابعة السياقية (Contextual Follow-up Pills) */
  fq_umbrella:   { ar: "هل أحتاج مظلة اليوم؟", en: "Do I need an umbrella today?", fr: "Ai-je besoin d'un parapluie aujourd'hui ?", de: "Brauche ich heute einen Regenschirm?", es: "¿Necesito paraguas hoy?", pt: "Preciso de guarda-chuva hoje?", it: "Mi serve l'ombrello oggi?" },
  fq_best_time:  { ar: "ما أفضل وقت للخروج اليوم؟", en: "What's the best time to go out today?", fr: "Quelle est la meilleure heure pour sortir aujourd'hui ?", de: "Wann ist heute die beste Zeit rauszugehen?", es: "¿Cuál es la mejor hora para salir hoy?", pt: "Qual a melhor hora para sair hoje?", it: "Qual è la migliore ora per uscire oggi?" },
  fq_tonight:    { ar: "كيف الجو الليلة؟", en: "How's the weather tonight?", fr: "Quel temps fera-t-il cette nuit ?", de: "Wie ist das Wetter heute Nacht?", es: "¿Cómo estará el clima esta noche?", pt: "Como estará o tempo esta noite?", it: "Com'è il meteo stanotte?" },
  fq_tomorrow:   { ar: "وماذا عن غداً؟", en: "What about tomorrow?", fr: "Et demain ?", de: "Und morgen?", es: "¿Y mañana?", pt: "E amanhã?", it: "E domani?" },
  fq_week:       { ar: "وماذا عن الأسبوع؟", en: "What about the week ahead?", fr: "Et la semaine ?", de: "Und die Woche?", es: "¿Y la semana?", pt: "E a semana?", it: "E la settimana?" },
  fq_laundry:    { ar: "هل أنشر الغسيل اليوم؟", en: "Should I hang laundry today?", fr: "Dois-je étendre le linge aujourd'hui ?", de: "Soll ich heute Wäsche aufhängen?", es: "¿Cuelgo la colada hoy?", pt: "Devo estender a roupa hoje?", it: "Stendo il bucato oggi?" },
  fq_spray:      { ar: "هل الجو مناسب لرش المحصول؟", en: "Is it safe to spray the crop?", fr: "Est-ce bon pour traiter la culture ?", de: "Kann ich die Kultur spritzen?", es: "¿Es bueno para fumigar el cultivo?", pt: "É bom para pulverizar a cultura?", it: "Va bene per trattare la coltura?" },
  fq_uv:         { ar: "هل أحتاج واقي شمس؟", en: "Do I need sunscreen?", fr: "Ai-je besoin de crème solaire ?", de: "Brauche ich Sonnenschutz?", es: "¿Necesito protector solar?", pt: "Preciso de protetor solar?", it: "Mi serve la crema solare?" },
  fq_dust:       { ar: "ما حالة الغبار والرياح غداً؟", en: "How about dust and wind tomorrow?", fr: "Poussière et vent demain ?", de: "Und Staub und Wind morgen ?", es: "¿Y el polvo y el viento mañana?", pt: "E a poeira e o vento amanhã?", it: "E la polvere e il vento domani?" },
  fq_retry:      { ar: "أعد المحاولة الآن", en: "Retry now", fr: "Réessayer maintenant", de: "Jetzt erneut versuchen", es: "Reintentar ahora", pt: "Tentar novamente", it: "Riprova ora" },

  /* اسم المحرك في رؤوس البطاقات */
  ai_name: { ar: "مَطَر AI", en: "Matar AI", fr: "Matar IA", de: "Matar AI", es: "Matar IA", pt: "Matar IA", it: "Matar IA" },

  /* الترحيب والردود الاحتياطية */
  welcome_title: { ar: "أهلاً بك في مَطَر AI", en: "Welcome to Matar AI", fr: "Bienvenue dans Matar IA", de: "Willkommen bei Matar AI", es: "Bienvenido a Matar IA", pt: "Bem-vindo ao Matar IA", it: "Benvenuto in Matar IA" },
  welcome_body: {
    ar: "أنا مساعدك الأرصادي الذكي — أحلل قراءة {model} لموقعك محلياً على جهازك بلا أي باقة إضافية. اسألني عن الملابس أو السفر أو الري أو حتى الدرون، وسأجيبك بشارة حكم واضحة والأرقام الحية التي استندت إليها.",
    en: "I'm your smart weather assistant — I analyze the {model} reading for your location locally on your device with zero extra data. Ask me about clothing, travel, irrigation or even drones, and I'll answer with a clear verdict and the live numbers behind it.",
    fr: "Je suis votre assistant météo intelligent — j'analyse la lecture {model} de votre position localement sur votre appareil, sans données supplémentaires. Demandez-moi vêtements, voyage, irrigation ou même drone, et je réponds avec un verdict clair et les chiffres en direct qui le fondent.",
    de: "Ich bin dein intelligenter Wetterassistent — ich analysiere die {model}-Daten deines Standorts lokal auf deinem Gerät, ohne zusätzliches Datenvolumen. Frag mich nach Kleidung, Reisen, Bewässerung oder sogar Drohnen — du bekommst ein klares Urteil und die Live-Zahlen dahinter.",
    es: "Soy tu asistente meteorológico inteligente: analizo la lectura de {model} de tu ubicación localmente en tu dispositivo, sin datos extra. Pregúntame por ropa, viajes, riego o incluso drones, y te responderé con un veredicto claro y los números en vivo que lo respaldan.",
    pt: "Sou o seu assistente meteorológico inteligente — analiso a leitura de {model} da sua localização localmente no seu dispositivo, sem dados extra. Pergunte sobre roupa, viagens, rega ou até drones, e respondo com um veredicto claro e os números ao vivo que o sustentam.",
    it: "Sono il tuo assistente meteo intelligente: analizzo la lettura di {model} della tua posizione localmente sul tuo dispositivo, senza dati extra. Chiedimi di vestiti, viaggi, irrigazione o persino droni, e rispondo con un verdetto chiaro e i numeri live che lo fondano.",
  },
  greet_body: {
    ar: "أهلاً! أنا مَطَر AI. الآن في {place}: {desc} بحرارة {t}. اكتب سؤالك بحرّية أو جرّب أحد الاقتراحات بالأسفل.",
    en: "Hello! I'm Matar AI. Right now in {place}: {desc} at {t}. Type your question freely or try one of the suggestions below.",
    fr: "Bonjour ! Je suis Matar IA. En ce moment à {place} : {desc} à {t}. Pose ta question librement ou essaie une suggestion ci-dessous.",
    de: "Hallo! Ich bin Matar AI. Gerade in {place}: {desc} bei {t}. Stell deine Frage frei oder probiere einen Vorschlag unten.",
    es: "¡Hola! Soy Matar IA. Ahora en {place}: {desc} a {t}. Escribe tu pregunta con libertad o prueba una sugerencia de abajo.",
    pt: "Olá! Sou o Matar IA. Agora em {place}: {desc} a {t}. Escreve a tua pergunta livremente ou experimenta uma sugestão abaixo.",
    it: "Ciao! Sono Matar AI. Ora a {place}: {desc} a {t}. Scrivi la tua domanda liberamente o prova un suggerimento qui sotto.",
  },
  unknown_body: {
    ar: "سؤال ممتاز! لم أضبط مجاله بدقة، لكن إليك خلاصة الجو الآن: {desc} بحرارة {t} ومحسوسة {f}. صيغ سؤالك حول: الملابس · السفر · الري · الدرون · البحر · المطر · الرياح · الحرارة · الشمس · الملخص — أو جرّب أحد الاقتراحات.",
    en: "Great question! I couldn't pin down its exact field, so here's the current snapshot: {desc} at {t} (feels like {f}). Phrase your question around: clothing · travel · irrigation · drone · sea · rain · wind · temperature · sun · summary — or try a suggestion.",
    fr: "Excellente question ! Je n'ai pas cerné son domaine exact, voici donc l'instantané actuel : {desc} à {t} (ressenti {f}). Formule ta question autour de : vêtements · voyage · irrigation · drone · mer · pluie · vent · température · soleil · résumé — ou essaie une suggestion.",
    de: "Gute Frage! Ich konnte das Feld nicht genau eingrenzen, hier der aktuelle Schnappschuss: {desc} bei {t} (gefühlt {f}). Formuliere deine Frage um: Kleidung · Reise · Bewässerung · Drohne · Meer · Regen · Wind · Temperatur · Sonne · Übersicht — oder probiere einen Vorschlag.",
    es: "¡Buena pregunta! No pude identificar su campo exacto, así que aquí va el panorama actual: {desc} a {t} (sensación {f}). Enfoca tu pregunta en: ropa · viaje · riego · dron · mar · lluvia · viento · temperatura · sol · resumen — o prueba una sugerencia.",
    pt: "Ótima pergunta! Não identifiquei o campo exato, então aqui vai o panorama atual: {desc} a {t} (sensação {f}). Formula a pergunta em torno de: roupa · viagem · rega · drone · mar · chuva · vento · temperatura · sol · resumo — ou experimenta uma sugestão.",
    it: "Bella domanda! Non ho individuato il campo esatto, ecco l'istantanea attuale: {desc} a {t} (percepita {f}). Formula la domanda su: vestiti · viaggi · irrigazione · drone · mare · pioggia · vento · temperatura · sole · riepilogo — o prova un suggerimento.",
  },
  nodata_body: {
    ar: "لحظة من فضلك — ما زلت أنتظر وصول قراءة النموذج النشط لموقعك. تأكد من الاتصال ثم أعد المحاولة بعد ثوانٍ، أو افتح لوحة القيادة حتى تكتمل القراءة الأولى وسأتابع تلقائياً.",
    en: "One moment please — I'm still waiting for the active model's reading for your location. Check your connection and retry in a few seconds, or open the dashboard until the first reading completes and I'll follow up automatically.",
    fr: "Un instant s'il te plaît — j'attends encore la lecture du modèle actif pour ta position. Vérifie ta connexion puis réessaie dans quelques secondes, ou ouvre le tableau de bord jusqu'à la première lecture et je prendrai le relais automatiquement.",
    de: "Einen Moment bitte — ich warte noch auf die Daten des aktiven Modells für deinen Standort. Prüfe deine Verbindung und versuche es in wenigen Sekunden erneut, oder öffne das Dashboard, bis die erste Lesung da ist — ich folge dann automatisch.",
    es: "Un momento por favor: sigo esperando la lectura del modelo activo para tu ubicación. Comprueba tu conexión y reintenta en unos segundos, o abre el panel hasta que se complete la primera lectura y yo sigo automáticamente.",
    pt: "Um momento, por favor — ainda espero a leitura do modelo ativo para a sua localização. Verifica a ligação e tenta de novo em segundos, ou abre o painel até a primeira leitura completar-se e eu sigo automaticamente.",
    it: "Un attimo per favore: sto ancora aspettando la lettura del modello attivo per la tua posizione. Controlla la connessione e riprova tra pochi secondi, oppure apri il pannello finché non arriva la prima lettura e io seguo automaticamente.",
  },
  typing_sr: { ar: "مَطَر AI يحلّل البيانات…", en: "Matar AI is analyzing…", fr: "Matar IA analyse…", de: "Matar AI analysiert…", es: "Matar IA está analizando…", pt: "O Matar IA está a analisar…", it: "Matar AI sta analizzando…" },

  /* ① الملابس والراحة الحرارية */
  cl_cold: {
    ar: "برودة واضحة والمحسوسة تهبط إلى {f} — جاكيت شتوي دافئ فوق طبقتين، مع تغطية الرأس واليدين صباحاً ومساءً، وتجنّب الوقوف طويلاً في التيار المباشر.",
    en: "Noticeable cold with a feels-like of {f} — a warm winter jacket over two layers, cover your head and hands in the morning and evening, and avoid standing long in the direct wind.",
    fr: "Froid notable, ressenti descendant à {f} — une doudoune chaude sur deux couches, couvre tête et mains matin et soir, et évite de rester longtemps exposé au vent.",
    de: "Deutlich kalt, gefühlt bis {f} — eine warme Winterjacke über zwei Schichten, morgens und abends Kopf und Hände bedecken und lange im direkten Zugwind vermeiden.",
    es: "Frío notable con sensación de {f}: una chaqueta de invierno cálida sobre dos capas, cubre cabeza y manos por la mañana y la noche, y evita permanecer mucho en el viento directo.",
    pt: "Frio evidente com sensação de {f} — um casaco de inverno quente sobre duas camadas, cobre a cabeça e as mãos de manhã e à noite, e evita ficar muito tempo no vento direto.",
    it: "Freddo marcato, percepita in discesa fino a {f} — un giaccone invernale caldo sopra due strati, copri testa e mani mattina e sera ed evita di sostare a lungo nel vento diretto.",
  },
  cl_cool: {
    ar: "برودة خفيفة والمحسوسة {f} — سترة خفيفة أو قميص طويل الأكمام تكفي للتنقلات القصيرة، وطبقة إضافية إن خرجت متأخراً.",
    en: "Light chill with a feels-like of {f} — a light jacket or long-sleeve shirt is enough for short trips; add a layer if you're out late.",
    fr: "Légère fraîcheur, ressenti {f} — une veste légère ou une manche longue suffit pour les courts trajets ; ajoute une couche si tu sors tard.",
    de: "Leichte Kühle, gefühlt {f} — eine leichte Jacke oder ein Langarmshirt reicht für kurze Wege; nimm eine Schicht mehr, wenn du spät unterwegs bist.",
    es: "Frescor ligero con sensación de {f}: una chaqueta ligera o camisa de manga larga basta para trayectos cortos; añade una capa si sales tarde.",
    pt: "Frescura leve com sensação de {f} — um casaco leve ou camisa de manga comprida chega para deslocações curtas; acrescenta uma camada se saíres tarde.",
    it: "Frescura leggera, percepita {f} — una giacca leggera o una maglia a maniche lunghe basta per i brevi spostamenti; aggiungi uno strato se esci tardi.",
  },
  cl_mild: {
    ar: "جو معتدل مريح والمحسوسة {f} — ملابس خفيفة متوسطة مناسبة تماماً، وطبقة رقيقة للمساء إن خططت للسهر الخارجي.",
    en: "Pleasant mild weather, feels like {f} — light-to-medium clothing is perfect; a thin layer for the evening if you plan to stay out.",
    fr: "Temps doux et agréable, ressenti {f} — des vêtements légers à intermédiaires sont parfaits ; une couche fine pour le soir si tu prévois de rester dehors.",
    de: "Angenehm mild, gefühlt {f} — leichte bis mittlere Kleidung passt perfekt; eine dünne Schicht für den Abend, wenn du draußen bleibst.",
    es: "Clima suave y agradable, sensación {f}: ropa ligera a intermedia es perfecta; una capa fina para la noche si piensas quedarte fuera.",
    pt: "Tempo ameno e agradável, sensação {f} — roupa leve a intermédia é perfeita; uma camada fina para a noite se planeares ficar fora.",
    it: "Clima mite e piacevole, percepita {f} — abiti leggeri o intermedi vanno benissimo; uno strato sottile per la sera se resti fuori.",
  },
  cl_warm: {
    ar: "جو دافئ لطيف والمحسوسة {f} — تيشيرت أو قميص قطني خفيف مناسب تماماً، ولا حاجة لأي طبقات ثقيلة.",
    en: "Nicely warm, feels like {f} — a t-shirt or light cotton shirt is all you need; no heavy layers required.",
    fr: "Doucement chaud, ressenti {f} — un t-shirt ou une chemise légère en coton suffit ; aucune couche lourde nécessaire.",
    de: "Angenehm warm, gefühlt {f} — ein T-Shirt oder ein leichtes Baumwollhemd genügt; schwere Schichten sind überflüssig.",
    es: "Cálidamente agradable, sensación {f}: una camiseta o camisa ligera de algodón es todo lo que necesitas; sin capas pesadas.",
    pt: "Agradavelmente quente, sensação {f} — uma t-shirt ou camisa leve de algodão é tudo o que precisas; sem camadas pesadas.",
    it: "Piacevolmente caldo, percepita {f} — una t-shirt o una camicia leggera di cotone bastano; niente strati pesanti.",
  },
  cl_hot: {
    ar: "جو حار والمحسوسة {f} — ملابس صيفية فاتحة اللون واسعة القطن، مع واقي شمس إن طالت ساعاتك في الخارج وارتواء منتظم.",
    en: "Hot weather, feels like {f} — loose light-colored cotton summer wear, with sunscreen if you're out long and steady hydration.",
    fr: "Il fait chaud, ressenti {f} — tenue d'été ample en coton clair, avec crème solaire si tu restes longtemps dehors et une hydratation régulière.",
    de: "Heiß, gefühlt {f} — weite, helle Baumwollkleidung, mit Sonnenschutz bei langem Aufenthalt draußen und regelmäßigem Trinken.",
    es: "Calor, sensación {f}: ropa de verano holgada de algodón claro, con protector solar si pasas mucho tiempo fuera e hidratación constante.",
    pt: "Calor, sensação {f} — roupa de verão larga de algodão claro, com protetor solar se ficares muito fora e hidratação regular.",
    it: "Caldo, percepita {f} — abiti estivi ampi di cotone chiaro, con crema solare se resti a lungo fuori e idratazione regolare.",
  },
  cl_heat: {
    ar: "إجهاد حراري شديد: المحسوسة تبلغ {f} — قطن فاتح واسع، حمل الماء دائماً، وتجنّب الشمس بين 11 و4 عصراً؛ وأي مجهود خارجي يؤجَّل للصباح الباكر جداً.",
    en: "Severe heat stress: feels like {f} — loose light cotton, always carry water, and avoid the sun between 11am and 4pm; any outdoor exertion moves to very early morning.",
    fr: "Fort stress thermique : ressenti {f} — coton clair et ample, porte toujours de l'eau, évite le soleil entre 11h et 16h ; tout effort extérieur passe au très tôt le matin.",
    de: "Starke Hitzebelastung: gefühlt {f} — helle, weite Baumwolle, immer Wasser dabeihaben und die Sonne zwischen 11 und 16 Uhr meiden; jede Anstrengung im Freien wandert in den sehr frühen Morgen.",
    es: "Estrés térmico severo: sensación {f} — algodón claro y holgado, lleva siempre agua y evita el sol entre las 11 y las 16; cualquier esfuerzo al aire libre pasa al amanecer.",
    pt: "Stress térmico severo: sensação {f} — algodão claro e largo, transporta sempre água e evita o sol entre as 11 e as 16; qualquer esforço ao ar livre passa para muito cedo.",
    it: "Fortissimo stress da caldo: percepita {f} — cotone chiaro e ampio, porta sempre acqua ed evita il sole tra le 11 e le 16; ogni sforzo all'aperto slitta al primo mattino.",
  },
  cl_rain_add: {
    ar: " واحتمال مطر {p} خلال الفترة — أضف مظلة قابلة للطي إلى حقيبتك.",
    en: " Rain chance is {p} in this window — add a foldable umbrella to your bag.",
    fr: " Risque de pluie de {p} sur la période — ajoute un parapluie pliable à ton sac.",
    de: " Regenrisiko {p} im Zeitraum — nimm einen faltbaren Regenschirm mit.",
    es: " Probabilidad de lluvia de {p} en el periodo: añade un paraguas plegable a tu bolso.",
    pt: " Probabilidade de chuva de {p} no período — acrescenta um guarda-chuva dobrável à mochila.",
    it: " Probabilità di pioggia {p} nella finestra — aggiungi un ombrello pieghevole alla borsa.",
  },

  /* ② السفر والطرق */
  tr_storm: {
    ar: "نشاط رعدي متوقع على المسار مع هبّات تصل {g} — أجّل الرحلة غير الضرورية؛ وإن كان السفر حتمياً فقسّمه بمحطات استراحة وأبلغ ذويك بالمسار والتوقيت.",
    en: "Thunderstorm activity expected along the route with gusts up to {g} — postpone non-essential trips; if you must travel, split it with rest stops and share your route and timing with family.",
    fr: "Activité orageuse attendue sur l'itinéraire avec des rafales jusqu'à {g} — reporte les trajets non essentiels ; si tu dois partir, fractionne avec des pauses et préviens tes proches de l'itinéraire et de l'horaire.",
    de: "Gewitteraktivität auf der Strecke mit Böen bis {g} — verschiebe unnötige Fahrten; wenn die Fahrt sein muss, plane Raststopps ein und teile Route und Zeitplan mit deinen Angehörigen.",
    es: "Se prevé actividad tormentosa en la ruta con rachas de hasta {g}: pospón los viajes no esenciales; si debes viajar, divídelo con paradas de descanso y avisa a los tuyos de ruta y horario.",
    pt: "Atividade trovoada prevista na rota com rajadas até {g} — adia viagens não essenciais; se tiveres de viajar, divide-a com paradas de descanso e avisa os teus da rota e do horário.",
    it: "Attività temporalesca prevista lungo il percorso con raffiche fino a {g} — rimanda i viaggi non essenziali; se devi proprio partire, spezzalo con soste e comunica a casa percorso e orari.",
  },
  tr_fog: {
    ar: "الرؤية الأفقية تنهار إلى {v} بسبب الشبورة — أجّل الانطلاق إن أمكن؛ وإن كان السفر حتمياً فخفّض السرعة بشدة، شغّل أضواء الضباب لا العالية، وضاعف مسافة الأمان.",
    en: "Horizontal visibility collapses to {v} in fog — delay departure if you can; if you must go, slow down sharply, use fog lights not high beams, and double your following distance.",
    fr: "La visibilité horizontale s'effondre à {v} dans le brouillard — retarde le départ si possible ; si tu dois partir, réduis fortement la vitesse, mets les antibrouillards et non les pleins phares, et double la distance de sécurité.",
    de: "Die Sicht bricht im Nebel auf {v} ein — verschiebe die Abfahrt wenn möglich; wenn du fahren musst, fahr deutlich langsamer, Nebelscheinwerfer statt Fernlicht und verdopple den Abstand.",
    es: "La visibilidad horizontal se desploma a {v} por niebla: retrasa la salida si puedes; si debes ir, reduce mucho la velocidad, usa antinieblas no luces altas, y duplica la distancia de seguridad.",
    pt: "A visibilidade horizontal colapsa para {v} com nevoeiro — adia a partida se puderes; se tiveres de ir, reduz muito a velocidade, usa os faróis de nevoeiro e não os máximos, e duplica a distância de segurança.",
    it: "La visibilità orizzontale crolla a {v} nella nebbia — rimanda la partenza se puoi; se devi andare, rallenta nettamente, usa i fendinebbia non gli abbaglianti e raddoppia la distanza di sicurezza.",
  },
  tr_wind: {
    ar: "هبّات رياح تصل {g} على الطرق المكشوفة والكباري — تمسّك بالمقود بثبات، خفّض السرعة، واحذر انزياح المقطورات والعربات المرتفعة.",
    en: "Crosswind gusts up to {g} on open roads and bridges — grip the wheel firmly, ease off the speed, and watch for trailer sway and high-sided vehicles.",
    fr: "Rafales latérales jusqu'à {g} sur routes ouvertes et ponts — tiens fermement le volant, réduis la vitesse et méfie-toi des remorques et des véhicules hauts.",
    de: "Querböen bis {g} auf offenen Straßen und Brücken — das Lenkrad fest halten, Tempo rausnehmen und auf Schleppenwind und hohe Fahrzeuge achten.",
    es: "Rachas cruzadas de hasta {g} en carreteras abiertas y puentes: sujeta el volante con firmeza, reduce la velocidad y cuidado con remolques y vehículos altos.",
    pt: "Rajadas laterais até {g} em estradas abertas e pontes — segura bem o volante, reduz a velocidade e atenção ao desvio de reboques e veículos altos.",
    it: "Raffiche laterali fino a {g} su strade aperte e ponti — tieni saldo il volante, riduci la velocità e bada allo sbandamento di rimorchi e mezzi alti.",
  },
  tr_rain: {
    ar: "احتمال مطر {p} بكميات تقارب {mm} — الأسفلت يزلق مع أول قطرات: شغّل الأنوار، وسّع مسافة التوقف، وتجنّب الممرات المغمورة والكبح المفاجئ.",
    en: "Rain chance {p} with amounts near {mm} — asphalt turns slick with the first drops: turn on the lights, extend braking distance, and avoid flooded lanes and sudden braking.",
    fr: "Risque de pluie {p} avec des cumuls vers {mm} — l'enrobé glisse dès les premières gouttes : allume les feux, allonge la distance de freinage et évite les passages inondés et le freinage brusque.",
    de: "Regenrisiko {p} mit Mengen um {mm} — Asphalt wird bei den ersten Tropfen rutschig: Licht an, Bremsweg verlängern und überflutete Spuren und Vollbremsungen vermeiden.",
    es: "Probabilidad de lluvia {p} con cantidades cercanas a {mm}: el asfalto resbala con las primeras gotas; enciende las luces, amplia la distancia de frenado y evita carriles inundados y frenadas bruscas.",
    pt: "Probabilidade de chuva {p} com quantidades perto de {mm} — o alcatrão escorrega com as primeiras gotas: acende as luzes, aumenta a distância de travagem e evita faixas alagadas e travagens bruscas.",
    it: "Probabilità di pioggia {p} con quantità intorno a {mm} — l'asfalto scivola con le prime gocce: accendi le luci, allunga la distanza di frenata ed evita corsie allagate e frenate improvvise.",
  },
  tr_ok: {
    ar: "ظروف سفر مريحة: رؤية أفقية {v} وهبّات لا تتجاوز {g} واحتمال مطر {p} — الطريق مفتوح أمامك مع وقفة راحة كل ساعتين.",
    en: "Comfortable travel conditions: visibility {v}, gusts no higher than {g} and rain chance {p} — the road is open; plan a rest stop every two hours.",
    fr: "Conditions de voyage confortables : visibilité {v}, rafales limitées à {g} et risque de pluie {p} — la route est ouverte ; prévois une pause toutes les deux heures.",
    de: "Bequeme Reisebedingungen: Sicht {v}, Böen höchstens {g} und Regenrisiko {p} — die Straße ist frei; plane alle zwei Stunden eine Pause.",
    es: "Condiciones de viaje cómodas: visibilidad {v}, rachas que no superan {g} y probabilidad de lluvia {p}; la carretera está abierta, con parada de descanso cada dos horas.",
    pt: "Condições de viagem confortáveis: visibilidade {v}, rajadas não acima de {g} e probabilidade de chuva {p} — a estrada está aberta; faz uma parada a cada duas horas.",
    it: "Condizioni di viaggio comode: visibilità {v}, raffiche non oltre {g} e probabilità di pioggia {p} — la strada è aperta; prevedi una sosta ogni due ore.",
  },

  /* ③ الزراعة والري */
  ag_rain: {
    ar: "خبر جيد لأرضك: النموذج يتوقع {mm} أمطار خلال {w} — أوقف الري تماماً ودع السماء تقوم بالعمل، وافحص تصريف المساقط قبل وصول المطر.",
    en: "Good news for your land: the model expects {mm} of rain {w} — stop irrigation entirely and let the sky do the work; check drainage furrows before the rain arrives.",
    fr: "Bonne nouvelle pour ta terre : le modèle attend {mm} de pluie {w} — stoppe totalement l'irrigation et laisse le ciel travailler ; vérifie le drainage des sillons avant l'arrivée de la pluie.",
    de: "Gute Nachricht für dein Land: Das Modell erwartet {mm} Regen {w} — die Bewässerung komplett stoppen und den Himmel arbeiten lassen; vor dem Regen die Entwässerungsgräben prüfen.",
    es: "Buenas noticias para tu tierra: el modelo espera {mm} de lluvia {w} — detén el riego por completo y deja que el cielo haga el trabajo; revisa el drenaje de los surcos antes de que llegue.",
    pt: "Boas notícias para a tua terra: o modelo espera {mm} de chuva {w} — para a rega por completo e deixa o céu trabalhar; verifica a drenagem dos regos antes de a chuva chegar.",
    it: "Buone notizie per il tuo terreno: il modello prevede {mm} di pioggia {w} — interrompi del tutto l'irrigazione e lascia lavorare il cielo; controlla il drenaggio dei solchi prima che arrivi.",
  },
  ag_dry: {
    ar: "رطوبة التربة عند {m} على عمق الجذور مع طلب تبخري {e} يومياً — الأرض تحتاج رية عميقة بعد الغروب، وغطِّ سطح التربة لتقليل الفقد.",
    en: "Soil moisture is at {m} in the root zone with an evaporative demand of {e} per day — the land needs a deep watering after sunset; mulch the surface to cut losses.",
    fr: "L'humidité du sol est de {m} dans la zone racinaire avec une demande évaporative de {e} par jour — la terre a besoin d'une irrigation profonde après le coucher du soleil ; un paillage de surface réduira les pertes.",
    de: "Die Bodenfeuchte liegt bei {m} im Wurzelraum bei einem Verdunstungsbedarf von {e} pro Tag — das Land braucht nach Sonnenuntergang eine tiefe Bewässerung; die Oberfläche mulchen, um Verluste zu senken.",
    es: "La humedad del suelo está en {m} en la zona radicular con una demanda evaporativa de {e} al día: la tierra necesita un riego profundo tras el atardecer; acolcha la superficie para reducir pérdidas.",
    pt: "A humidade do solo está em {m} na zona radicular com procura evaporativa de {e} por dia — a terra precisa de rega profunda depois do pôr do sol; cobre a superfície com mulch para reduzir perdas.",
    it: "L'umidità del suolo è al {m} nella zona radicale con una richiesta evaporativa di {e} al giorno — il terreno ha bisogno di un'irrigazione profonda dopo il tramonto; pacciamare la superficie per ridurre le perdite.",
  },
  ag_ok: {
    ar: "توازن مريح: رطوبة التربة {m} والتبخر المرجعي {e} يومياً — لا حاجة لري عاجل اليوم؛ نافذة جيدة للعمليات الميدانية الخفيفة.",
    en: "A comfortable balance: soil moisture {m} and reference ET {e} per day — no urgent irrigation needed today; a good window for light field operations.",
    fr: "Un équilibre confortable : humidité du sol {m} et ET de référence {e} par jour — pas d'irrigation urgente aujourd'hui ; bonne fenêtre pour les travaux légers au champ.",
    de: "Eine bequeme Balance: Bodenfeuchte {m} und Referenz-ET {e} pro Tag — heute ist keine dringende Bewässerung nötig; gutes Zeitfenster für leichte Feldarbeiten.",
    es: "Un equilibrio cómodo: humedad del suelo {m} y ET de referencia {e} al día — hoy no hace falta riego urgente; buena ventana para labores ligeras de campo.",
    pt: "Um equilíbrio confortável: humidade do solo {m} e ET de referência {e} por dia — hoje não há rega urgente; boa janela para operações ligeiras de campo.",
    it: "Un equilibrio confortevole: umidità del suolo {m} ed ET di riferimento {e} al giorno — nessuna irrigazione urgente oggi; buona finestra per le lavorazioni leggere.",
  },
  ag_spray_add: {
    ar: " وأجّل الرش الكيميائي — الهبّات {g} ستحمل المبيد خارج المستهدف وتضر الأحواجز المجاورة.",
    en: " And delay chemical spraying — gusts of {g} will drift the spray off target and hit neighboring plots.",
    fr: " Et reporte le traitement chimique — des rafales de {g} dériveront le produit hors cible vers les parcelles voisines.",
    de: " Und verschiebe die Spritzung — bei Böen von {g} verweht das Mittel vom Ziel in Nachbarparzellen.",
    es: " Y retrasa la fumigación química: rachas de {g} derivarán el producto fuera del objetivo y dañarán parcelas vecinas.",
    pt: " E adia a pulverização química — rajadas de {g} arrastarão o produto para fora do alvo e afetarão parcelas vizinhas.",
    it: " E rimanda il trattamento chimico — raffiche di {g} sposteranno il prodotto fuori bersaglio verso le parcelle vicine.",
  },
  ag_frost: {
    ar: "صقيع فجري متوقع والصغرى {t} — غطِّ الشتلات الحساسة، واسقِ التربة قبل الغروب لتخزين حرارة النهار، وافصل خراطيم الري الليلية.",
    en: "Radiation frost expected with a low of {t} — cover sensitive seedlings, water the soil before sunset to bank daytime heat, and disconnect overnight irrigation hoses.",
    fr: "Gel nocturne de rayonnement attendu, minimum {t} — couvre les plantules sensibles, arrose le sol avant le coucher du soleil pour stocker la chaleur du jour et débranche les tuyaux d'irrigation nocturne.",
    de: "Strahlungsfrost mit {t} im Minimum erwartet — empfindliche Setzlinge abdecken, vor Sonnenuntergang den Boden wässern, um Tageswärme zu speichern, und nächtliche Schläuche trennen.",
    es: "Se prevé helada por radiación con mínima de {t}: cubre plántulas sensibles, riega el suelo antes del atardecer para almacenar el calor del día y desconecta las mangueras de riego nocturno.",
    pt: "Geada por radiação prevista com mínimo de {t} — cobre as plântulas sensíveis, rega o solo antes do pôr do sol para armazenar o calor do dia e desconecta as mangueiras de rega noturna.",
    it: "Prevista brina da irraggiamento con minima di {t} — copri le piantine sensibili, irriga il suolo prima del tramonto per immagazzinare il calore del giorno e scollega i tubi notturni.",
  },

  /* ④ الدرونز والطيران الخفيف */
  dr_danger: {
    ar: "لا تُقلع اليوم: الهبّات تبلغ {g} والرؤية {v} — أشهر أسباب فقدان الدرونز الرياح القوية والرؤية المنخفضة؛ انتظر نافذة أهدأ.",
    en: "No flying today: gusts reach {g} and visibility is {v} — the most common causes of drone loss are strong winds and low visibility; wait for a calmer window.",
    fr: "Pas de vol aujourd'hui : les rafales atteignent {g} et la visibilité est de {v} — vents forts et faible visibilité sont les premières causes de perte de drones ; attends une fenêtre plus calme.",
    de: "Heute kein Fliegen: Böen erreichen {g} und die Sicht beträgt {v} — starke Winde und schlechte Sicht sind die häufigsten Ursachen für Drohnenverluste; warte auf ein ruhigeres Fenster.",
    es: "Hoy no vueles: las rachas llegan a {g} y la visibilidad es {v} — el viento fuerte y la baja visibilidad son las causas más comunes de pérdida de drones; espera una ventana más tranquila.",
    pt: "Hoje não voes: as rajadas chegam a {g} e a visibilidade é {v} — vento forte e baixa visibilidade são as causas mais comuns de perda de drones; espera por uma janela mais calma.",
    it: "Oggi non volare: le raffiche arrivano a {g} e la visibilità è {v} — vento forte e bassa visibilità sono le cause più comuni di perdita dei droni; aspetta una finestra più calma.",
  },
  dr_warn: {
    ar: "ظروف حدّية للطيران الخفيف: هبّات {g} ورؤية {v} واحتمال هطول {p} — اختصر مدة الرحلة، طِر بعيداً عن العوائق، وجهّز خطة هبوط اضطراري قريبة.",
    en: "Marginal conditions for light aviation: gusts {g}, visibility {v} and precipitation chance {p} — keep the flight short, stay clear of obstacles, and have a nearby emergency-landing plan.",
    fr: "Conditions limites pour le vol léger : rafales {g}, visibilité {v} et risque de précipitations {p} — raccourcis le vol, tiens-toi à distance des obstacles et prépare un plan d'atterrissage d'urgence à proximité.",
    de: "Grenzwertige Bedingungen für Leichtflug: Böen {g}, Sicht {v} und Niederschlagsrisiko {p} — den Flug kurz halten, Hindernisse meiden und einen Notlandeplan in der Nähe haben.",
    es: "Condiciones límite para aviación ligera: rachas {g}, visibilidad {v} y probabilidad de precipitación {p} — acorta el vuelo, aléjate de obstáculos y ten un plan de aterrizaje de emergencia cercano.",
    pt: "Condições marginais para aviação leve: rajadas {g}, visibilidade {v} e probabilidade de precipitação {p} — encurta o voo, mantém distância de obstáculos e tem um plano de aterragem de emergência próximo.",
    it: "Condizioni al limite per il volo leggero: raffiche {g}, visibilità {v} e probabilità di precipitazioni {p} — accorcia il volo, stagli lontano dagli ostacoli e tieni pronto un piano di atterraggio di emergenza vicino.",
  },
  dr_ok: {
    ar: "نافذة إقلاع ممتازة: هبّات {g} ورؤية {v} وسماء خالية من الهطول — حافظ على خط البصر المباشر وافحص البوصلة قبل الإقلاع.",
    en: "An excellent launch window: gusts {g}, visibility {v} and a precipitation-free sky — keep direct line of sight and check the compass before takeoff.",
    fr: "Une excellente fenêtre de décollage : rafales {g}, visibilité {v} et ciel sans précipitations — garde le contact visuel direct et vérifie la boussole avant le décollage.",
    de: "Ein exzellentes Startfenster: Böen {g}, Sicht {v} und ein niederschlagsfreier Himmel — direkten Sichtkontakt halten und vor dem Start den Kompass prüfen.",
    es: "Una ventana de despegue excelente: rachas {g}, visibilidad {v} y cielo sin precipitaciones — mantén la línea de visión directa y comprueba la brújula antes de despegar.",
    pt: "Uma janela de descolagem excelente: rajadas {g}, visibilidade {v} e céu sem precipitação — mantém o contacto visual direto e verifica a bússola antes de descolar.",
    it: "Un'ottima finestra di decollo: raffiche {g}, visibilità {v} e cielo senza precipitazioni — mantieni la linea di vista diretta e controlla la bussola prima del decollo.",
  },

  /* ⑤ البحر والصيد */
  ma_danger: {
    ar: "بحر هائج: رياح {w} وهبّات {g} — أرجِئ الإبحار والصيد؛ القوارب الصغيرة معرضة للخطر، والسباحة ممنوعة تماماً.",
    en: "A raging sea: winds {w} and gusts {g} — postpone sailing and fishing; small boats are at risk and swimming is strictly off.",
    fr: "Mer déchaînée : vent {w} et rafales {g} — reporte la navigation et la pêche ; les petites embarcations sont en danger et la baignade est totalement déconseillée.",
    de: "Aufgewühlte See: Wind {w} und Böen {g} — Segeln und Angeln verschieben; kleine Boote sind gefährdet und Schwimmen ist tabu.",
    es: "Mar agitado: viento {w} y rachas {g} — pospón la navegación y la pesca; las embarcaciones pequeñas están en riesgo y nadar está totalmente desaconsejado.",
    pt: "Mar revolto: vento {w} e rajadas {g} — adia a navegação e a pesca; os barcos pequenos estão em risco e nadar está totalmente desaconselhado.",
    it: "Mare in tempesta: vento {w} e raffiche {g} — rimanda navigazione e pesca; le barche piccole sono a rischio e nuotare è assolutamente sconsigliato.",
  },
  ma_warn: {
    ar: "بحر مضطرب نسبياً: رياح {w} بهبّات {g} — السباحة للسبّاحين الأقوياء فقط وقرب الشاطئ، وأصحاب القوارب يلتزمون بالحذر وسواتر الموانئ.",
    en: "A moderately rough sea: winds {w} with gusts {g} — swimming only for strong swimmers and near the shore; boaters should stay cautious and within harbor shelters.",
    fr: "Mer moyennement agitée : vent {w} avec rafales {g} — baignade réservée aux bons nageurs près du rivage ; les plaisanciers restent prudents et à l'abri des ports.",
    de: "Mäßig raue See: Wind {w} mit Böen {g} — Schwimmen nur für starke Schwimmer nahe am Ufer; Bootsfahrer bleiben vorsichtig und im Schutz des Hafens.",
    es: "Mar moderadamente agitada: viento {w} con rachas {g} — nadar solo para nadadores fuertes y cerca de la orilla; los navegantes deben mantenerse prudentes y a cubierto del puerto.",
    pt: "Mar moderadamente agitado: vento {w} com rajadas {g} — nadar só para nadadores fortes e perto da costa; os navegantes mantêm-se prudentes e ao abrigo dos portos.",
    it: "Mare moderatamente mosso: vento {w} con raffiche {g} — nuotare solo per nuotatori forti e vicino a riva; i diportisti restino prudenti e al riparo dei porti.",
  },
  ma_ok: {
    ar: "بحر هادئ لطيف: رياح {w} واحتمال مطر {p} — يوم ممتاز للسباحة والصيد القريب وقضاء الوقت على الشاطئ.",
    en: "A calm, pleasant sea: winds {w} and rain chance {p} — an excellent day for swimming, near-shore fishing and beach time.",
    fr: "Mer calme et agréable : vent {w} et risque de pluie {p} — excellente journée pour la baignade, la pêche à proximité et le temps à la plage.",
    de: "Ruhiges, angenehmes Meer: Wind {w} und Regenrisiko {p} — ein herrlicher Tag zum Schwimmen, Angeln in Ufernähe und für den Strand.",
    es: "Mar en calma y agradable: viento {w} y probabilidad de lluvia {p} — un día excelente para nadar, pescar cerca de la costa y disfrutar de la playa.",
    pt: "Mar calmo e agradável: vento {w} e probabilidade de chuva {p} — um dia excelente para nadar, pescar perto da costa e passar tempo na praia.",
    it: "Mare calmo e piacevole: vento {w} e probabilità di pioggia {p} — giornata eccellente per nuotare, pescare vicino alla costa e godersi la spiaggia.",
  },

  /* ⑥ الأمطار والسحب والغسيل */
  rn_storm: {
    ar: "نعم، وبقوة: نشاط رعدي متوقع باحتمال {p} — برق ورياح نشطة وأمطار غزيرة محلية؛ ابقَ داخل المبنى أثناء الذروة وابتعد عن الأماكن المكشوفة والأشجار المنفردة.",
    en: "Yes, and intensely: thunderstorm activity expected with a {p} chance — lightning, active winds and heavy local downpours; stay indoors during the peak and avoid open ground and isolated trees.",
    fr: "Oui, et fort : activité orageuse attendue avec une probabilité de {p} — éclairs, vents actifs et fortes averses locales ; reste à l'intérieur au pic et éloigne-toi des zones découvertes et des arbres isolés.",
    de: "Ja, und heftig: Gewitteraktivität mit {p} Wahrscheinlichkeit — Blitz, kräftige Winde und örtlich starke Schauer; bleib auf dem Höhepunkt drinnen und meide freies Gelände und Einzelbäume.",
    es: "Sí, y con fuerza: se prevé actividad tormentosa con probabilidad {p} — rayos, vientos activos y chaparrones fuertes locales; quédate dentro durante el pico y evita zonas abiertas y árboles aislados.",
    pt: "Sim, e com força: atividade trovoada prevista com probabilidade {p} — relâmpagos, ventos ativos e aguaceiros fortes locais; fica dentro de casa no pico e evita zonas descobertas e árvores isoladas.",
    it: "Sì, e con forza: prevista attività temporalesca con probabilità {p} — lampi, venti attivi e rovesci locali intensi; resta al coperto durante il picco ed evita spazi aperti e alberi isolati.",
  },
  rn_yes: {
    ar: "تجهّز للمطر: الاحتمال {p} والكمية المتوقعة نحو {mm} خلال {w} — خذ مظلة أو معطف مطر، وتحرّك قبل الموعد أو بعده بساعة.",
    en: "Get ready for rain: the chance is {p} with about {mm} expected {w} — take an umbrella or raincoat, and move your plans an hour before or after the peak.",
    fr: "Prépare-toi à la pluie : probabilité {p} et environ {mm} attendus {w} — prends un parapluie ou un imperméable et décale tes déplacements d'une heure avant ou après.",
    de: "Mach dich auf Regen gefasst: {p} Wahrscheinlichkeit und etwa {mm} erwartet {w} — nimm Schirm oder Regenjacke und verschiebe deine Wege um eine Stunde davor oder danach.",
    es: "Prepárate para la lluvia: probabilidad {p} y unos {mm} previstos {w} — lleva paraguas o impermeable y mueve tus planes una hora antes o después.",
    pt: "Prepara-te para a chuva: probabilidade {p} e cerca de {mm} previstos {w} — leva guarda-chuva ou impermeável e desloca os teus planos uma hora antes ou depois.",
    it: "Preparati alla pioggia: probabilità {p} e circa {mm} previsti {w} — porta ombrello o impermeabile e sposta i tuoi spostamenti di un'ora prima o dopo.",
  },
  rn_light: {
    ar: "رشّات محتملة بنسبة {p} وكميات ضئيلة ({mm}) — مطر خفيف لن يعطّل خططك، لكن مظلة صغيرة في الشنطة فكرة حكيمة.",
    en: "Possible light showers at {p} with tiny amounts ({mm}) — light rain that won't derail your plans, though a small umbrella in the bag is a wise move.",
    fr: "Averses légères possibles à {p} avec de faibles quantités ({mm}) — une pluie fine qui ne bouleversera pas tes plans, mais un petit parapluie au sac reste prudent.",
    de: "Leichte Schauer möglich bei {p} mit geringen Mengen ({mm}) — ein feiner Regen, der deine Pläne nicht sprengt, doch ein kleiner Schirm in der Tasche ist klug.",
    es: "Lluvias ligeras posibles al {p} con cantidades mínimas ({mm}): una lluvia fina que no trastocará tus planes, aunque un paraguas pequeño en el bolso es prudente.",
    pt: "Aguaceiros ligeiros possíveis a {p} com quantidades mínimas ({mm}) — chuva fraca que não compromete os planos, mas um guarda-chuva pequeno na mochila é prudente.",
    it: "Rovesci leggeri possibili al {p} con quantità minime ({mm}) — una pioggia leggera che non sconvolgerà i piani, anche se un piccolo ombrello in borsa è saggio.",
  },
  rn_no: {
    ar: "لا مطر يُذكر خلال {w}: الاحتمال لا يتجاوز {p} والغطاء السحابي {c} — فرصة ممتازة للخروج.",
    en: "No meaningful rain {w}: the chance is just {p} and cloud cover is {c} — an excellent opportunity to head out.",
    fr: "Pas de pluie notable {w} : la probabilité n'est que {p} et la couverture nuageuse est de {c} — excellente occasion de sortir.",
    de: "Kein nennenswerter Regen {w}: die Wahrscheinlichkeit liegt nur bei {p} und die Bewölkung bei {c} — beste Gelegenheit rauszugehen.",
    es: "Sin lluvia destacable {w}: la probabilidad es solo {p} y la nubosidad es {c} — una excelente oportunidad para salir.",
    pt: "Sem chuva de destaque {w}: a probabilidade é apenas {p} e a nebulosidade é {c} — uma excelente oportunidade para sair.",
    it: "Nessuna pioggia significativa {w}: la probabilità è solo {p} e la copertura nuvolosa è {c} — un'ottima occasione per uscire.",
  },
  rn_laundry_bad: {
    ar: " الغسيل؟ ليس اليوم — الرطوبة {h} ستُبطئ التجفيف والسماء قد تفتح فجأة.",
    en: " Laundry? Not today — humidity of {h} will slow drying and the sky may open up suddenly.",
    fr: " Le linge ? Pas aujourd'hui — une humidité de {h} ralentira le séchage et le ciel peut s'ouvrir d'un coup.",
    de: " Wäsche? Heute nicht — {h} Luftfeuchte verlangsamt das Trocknen und der Himmel kann plötzlich aufreißen.",
    es: " ¿Colada? Hoy no — una humedad de {h} ralentizará el secado y el cielo puede abrirse de golpe.",
    pt: " Roupa? Hoje não — a humidade de {h} tornará a secagem lenta e o céu pode abrir-se de repente.",
    it: " Bucato? Oggi no — un'umidità del {h} rallenterà l'asciugatura e il cielo può aprirsi all'improvviso.",
  },
  rn_laundry_good: {
    ar: " ونشر الغسيل اليوم قرار ممتاز — الرطوبة {h} والهواء جاهز للتجفيف.",
    en: " And hanging laundry today is an excellent call — humidity is {h} and the air is ready to dry.",
    fr: " Et étendre le linge aujourd'hui est une excellente idée — l'humidité est de {h} et l'air est prêt à sécher.",
    de: " Und Wäsche aufhängen ist heute ein prima Entschluss — die Luftfeuchte beträgt {h} und die Luft trocknet gern.",
    es: " Y tender la colada hoy es una gran decisión: la humedad es {h} y el aire está listo para secar.",
    pt: " E estender a roupa hoje é uma ótima decisão — a humidade é {h} e o ar está pronto para secar.",
    it: " E stendere il bucato oggi è un'ottima scelta — l'umidità è {h} e l'aria è pronta ad asciugare.",
  },

  /* ⑦ الرياح والغبار */
  wd_danger: {
    ar: "عواصف غبار محتملة: الهبّات {g} والغبار PM10 عند {pm} — أغلق النوافذ، شغّل المرطب إن توفر، وأصحاب الحساسية والربو يلتزمون بالداخل ويحملون البخّاخ.",
    en: "Possible dust storms: gusts {g} and PM10 dust at {pm} — close the windows, run a humidifier if you have one, and allergy and asthma sufferers should stay in with their inhalers.",
    fr: "Tempêtes de poussière possibles : rafales {g} et poussières PM10 à {pm} — ferme les fenêtres, lance un humidificateur si tu en as un, et les allergiques et asthmatiques restent dedans avec leur bronchodilatateur.",
    de: "Mögliche Sandstürme: Böen {g} und PM10-Staub bei {pm} — Fenster schließen, bei Bedarf einen Luftbefeuchter laufen lassen und Allergiker sowie Asthmatiker bleiben mit ihrem Spray drinnen.",
    es: "Posibles tormentas de polvo: rachas {g} y polvo PM10 en {pm} — cierra las ventanas, usa un humidificador si tienes, y alérgicos y asmáticos deben quedarse dentro con su inhalador.",
    pt: "Tempestades de poeira possíveis: rajadas {g} e poeira PM10 em {pm} — fecha as janelas, liga um humidificador se tiveres, e alérgicos e asmáticos ficam dentro com o inalador.",
    it: "Possibili tempeste di polvere: raffiche {g} e polvere PM10 a {pm} — chiudi le finestre, usa un umidificatore se ce l'hai, e allergici e asmatici restino dentro con l'inalatore.",
  },
  wd_warn: {
    ar: "رياح نشطة تحمل غباراً: هبّات {g} وPM10 نحو {pm} — أغلق الشبابيك وقت الذروة، وتجنّب الجلوس في المساحات المفتوحة إن كنت حسّاساً.",
    en: "Active winds carrying dust: gusts {g} with PM10 around {pm} — shut windows during the peak and avoid open-air seating if you're sensitive.",
    fr: "Vents actifs chargés de poussière : rafales {g} et PM10 vers {pm} — ferme les fenêtres au pic et évite les terrasses si tu es sensible.",
    de: "Aktive Winde mit Staub: Böen {g} und PM10 um {pm} — beim Höhepunkt die Fenster zu und als Empfindlicher die Sitzplätze im Freien meiden.",
    es: "Vientos activos con polvo: rachas {g} y PM10 en torno a {pm} — cierra las ventanas en el pico y evita estar al aire libre si eres sensible.",
    pt: "Ventos ativos com poeira: rajadas {g} e PM10 cerca de {pm} — fecha as janelas no pico e evita estar ao ar livre se fores sensível.",
    it: "Venti attivi con polvere: raffiche {g} e PM10 intorno a {pm} — chiudi le finestre nel picco ed evita di stare all'aperto se sei sensibile.",
  },
  wd_ok: {
    ar: "رياح هادئة إلى معتدلة ({w} بهبّات {g}) ولا غبار مؤثر متوقع — التهوية المنزلية آمنة والجو لطيف في الخارج.",
    en: "Calm-to-moderate winds ({w}, gusting {g}) and no significant dust expected — home ventilation is safe and the outdoors feels pleasant.",
    fr: "Vents calmes à modérés ({w}, rafales {g}) et aucune poussière notable attendue — aérer la maison est sans risque et l'extérieur est agréable.",
    de: "Ruhige bis mäßige Winde ({w}, Böen {g}) und kein nennenswerter Staub erwartet — Lüften ist gefahrlos und draußen ist es angenehm.",
    es: "Vientos de suaves a moderados ({w}, rachas {g}) y no se espera polvo significativo — ventilar la casa es seguro y fuera se está agradable.",
    pt: "Ventos calmos a moderados ({w}, rajadas {g}) e sem poeira significativa esperada — arejar casa é seguro e lá fora está agradável.",
    it: "Venti da calmi a moderati ({w}, raffiche {g}) e nessuna polvere significativa prevista — aerare casa è sicuro e fuori si sta bene.",
  },

  /* ⑧ الحرارة والبرودة */
  tp_heat_d: {
    ar: "موجة حر قاسية: العظمى {tmax} والمحسوسة تصل {f} — قلّل التعرض للشمس، اشرب ثلاثة لترات على الأقل، والجهد الخارجي يؤجَّل بالكامل.",
    en: "A brutal heatwave: a high of {tmax} and feels-like up to {f} — cut sun exposure, drink at least three liters, and outdoor exertion is fully postponed.",
    fr: "Canicule brutale : maximum {tmax} et ressenti jusqu'à {f} — réduit l'exposition au soleil, bois au moins trois litres et tout effort extérieur est reporté.",
    de: "Brutale Hitzerwelle: {tmax} im Maximum und gefühlt bis {f} — Sonnenexposition reduzieren, mindestens drei Liter trinken und jede Anstrengung im Freien fällt aus.",
    es: "Ola de calor brutal: máxima de {tmax} y sensación de hasta {f} — reduce la exposición al sol, bebe al menos tres litros y el esfuerzo al aire libre se pospone por completo.",
    pt: "Onda de calor brutal: máxima de {tmax} e sensação até {f} — reduz a exposição ao sol, bebe pelo menos três litros e o esforço ao ar livre é totalmente adiado.",
    it: "Ondata di caldo brutale: massima di {tmax} e percepita fino a {f} — riduci l'esposizione al sole, bevi almeno tre litri e lo sforzo all'aperto è interamente rimandato.",
  },
  tp_heat_w: {
    ar: "حر شديد: العظمى {tmax} والمحسوسة {f} — ظلّ وسوائل وتغطية الرأس، واختصار الخارج للصباح الباكر والمساء.",
    en: "Intense heat: a high of {tmax}, feels like {f} — shade, fluids and a covered head, keeping outdoor time to early morning and evening.",
    fr: "Chaleur intense : maximum {tmax}, ressenti {f} — ombre, hydratation et tête couverte, en réservant l'extérieur au petit matin et au soir.",
    de: "Starke Hitze: {tmax} im Maximum, gefühlt {f} — Schatten, Flüssigkeit und Kopfbedeckung, draußen nur früh morgens und abends.",
    es: "Calor intenso: máxima de {tmax}, sensación {f} — sombra, líquidos y cabeza cubierta, reservando el exterior para el amanecer y la tarde-noche.",
    pt: "Calor intenso: máxima de {tmax}, sensação {f} — sombra, líquidos e cabeça coberta, reservando o exterior para o amanhecer e o fim do dia.",
    it: "Caldo intenso: massima di {tmax}, percepita {f} — ombra, liquidi e testa coperta, riservando l'esterno al primo mattino e alla sera.",
  },
  tp_cold_w: {
    ar: "برد مُحسّس: الصغرى {tmin} والمحسوسة تنزل إلى {f} — طبقات حرارية وقفازات، والمدفأة تُجهَّز قبل الغروب.",
    en: "Biting cold: a low of {tmin} with feels-like down to {f} — thermal layers and gloves, with the heater sorted before sunset.",
    fr: "Froid mordant : minimum {tmin} et ressenti descendant à {f} — couches thermiques et gants, et le chauffage prêt avant le coucher du soleil.",
    de: "Beißende Kälte: {tmin} im Minimum und gefühlt bis {f} — Thermoschichten und Handschuhe, und die Heizung vor Sonnenuntergang startklar.",
    es: "Frío penetrante: mínima de {tmin} y sensación de hasta {f} — capas térmicas y guantes, y la calefacción lista antes del atardecer.",
    pt: "Frio penetrante: mínima de {tmin} e sensação até {f} — camadas térmicas e luvas, e o aquecimento pronto antes do pôr do sol.",
    it: "Freddo pungente: minima di {tmin} e percepita fino a {f} — strati termici e guanti, e il riscaldamento pronto prima del tramonto.",
  },
  tp_ok: {
    ar: "مدى حراري مريح: بين {tmin} ليلاً و{tmax} نهاراً (المحسوسة {f1} إلى {f2}) — جوّ متوازن لا يحتاج احتياطات خاصة.",
    en: "A comfortable temperature range: between {tmin} at night and {tmax} by day (feels-like {f1} to {f2}) — balanced weather needing no special precautions.",
    fr: "Une amplitude confortable : entre {tmin} la nuit et {tmax} le jour (ressenti {f1} à {f2}) — un temps équilibré sans précaution particulière.",
    de: "Bequemer Temperaturbereich: zwischen {tmin} nachts und {tmax} tagsüber (gefühlt {f1} bis {f2}) — ausgeglichenes Wetter ohne Sondermaßnahmen.",
    es: "Un rango térmico cómodo: entre {tmin} de noche y {tmax} de día (sensación de {f1} a {f2}) — clima equilibrado sin precauciones especiales.",
    pt: "Um intervalo térmico confortável: entre {tmin} à noite e {tmax} de dia (sensação de {f1} a {f2}) — tempo equilibrado sem precauções especiais.",
    it: "Un intervallo termico confortevole: tra {tmin} di notte e {tmax} di giorno (percepita da {f1} a {f2}) — clima equilibrato senza precauzioni particolari.",
  },
  tp_week: {
    ar: "خلال الأسبوع: أدفأ يوم {d1} بعظمى {t1}، وأبرد ليلة {d2} بصغرى {t2}، مع {n} أيام بفرص مطر — خطط أنشطتك على هذا الأساس.",
    en: "Across the week: the warmest day is {d1} with a high of {t1}, the coldest night {d2} with a low of {t2}, and {n} days with rain chances — plan your activities around this.",
    fr: "Sur la semaine : la journée la plus chaude est {d1} avec {t1}, la nuit la plus froide {d2} avec {t2}, et {n} jours avec des risques de pluie — organise-toi en conséquence.",
    de: "Über die Woche: der wärmste Tag ist {d1} mit {t1}, die kälteste Nacht {d2} mit {t2}, dazu {n} Tage mit Regenchancen — plane deine Aktivitäten danach.",
    es: "Durante la semana: el día más cálido es {d1} con {t1}, la noche más fría {d2} con {t2}, y {n} días con probabilidades de lluvia — organiza tus actividades en torno a esto.",
    pt: "Ao longo da semana: o dia mais quente é {d1} com {t1}, a noite mais fria {d2} com {t2}, e {n} dias com probabilidade de chuva — organiza as tuas atividades em torno disto.",
    it: "Nella settimana: il giorno più caldo è {d1} con {t1}, la notte più fredda {d2} con {t2}, e {n} giorni con probabilità di pioggia — organizza le attività di conseguenza.",
  },

  /* ⑨ الشمس والصحة والرياضة */
  uv_extreme: {
    ar: "أشعة متطرفة ({u}) مع عظمى {tmax} — حرق الجلد ممكن خلال 10 دقائق: واقي شمس 50+ كل ساعتين، قبعة ونظارة، والظل إلزامي بين 11 و4.",
    en: "Extreme UV ({u}) with a high of {tmax} — skin can burn in 10 minutes: SPF 50+ every two hours, hat and sunglasses, and shade is mandatory between 11am and 4pm.",
    fr: "UV extrêmes ({u}) avec un maximum de {tmax} — la peau peut brûler en 10 minutes : SPF 50+ toutes les deux heures, chapeau et lunettes, et l'ombre s'impose entre 11h et 16h.",
    de: "Extremes UV ({u}) bei {tmax} im Maximum — die Haut kann in 10 Minuten verbrennen: LSF 50+ alle zwei Stunden, Hut und Sonnenbrille, und zwischen 11 und 16 Uhr ist Schatten Pflicht.",
    es: "UV extremo ({u}) con máxima de {tmax} — la piel puede quemarse en 10 minutos: SPF 50+ cada dos horas, sombrero y gafas, y la sombra es obligatoria entre las 11 y las 16.",
    pt: "UV extremo ({u}) com máxima de {tmax} — a pele pode queimar em 10 minutos: FPS 50+ a cada duas horas, chapéu e óculos, e a sombra é obrigatória entre as 11 e as 16.",
    it: "UV estremi ({u}) con massima di {tmax} — la pelle può bruciare in 10 minuti: SPF 50+ ogni due ore, cappello e occhiali, e l'ombra è obbligatoria tra le 11 e le 16.",
  },
  uv_high: {
    ar: "أشعة مرتفعة ({u}) — واقي شمس واسع الطيف قبل الخروج بنصف ساعة، وقبعة بحافة، والرياضة المكشوفة تنتقل للصباح أو المساء.",
    en: "High UV ({u}) — broad-spectrum sunscreen half an hour before going out, a brimmed hat, and open-air sports move to morning or evening.",
    fr: "UV élevés ({u}) — crème solaire à large spectre une demi-heure avant de sortir, un chapeau à bords, et le sport en plein air bascule vers le matin ou le soir.",
    de: "Hohe UV ({u}) — Breitband-Sonnenschutz eine halbe Stunde vor dem Rausgehen, ein Hut mit Krempe, und Freilandsport wandert in Morgen oder Abend.",
    es: "UV alto ({u}) — protector solar de amplio espectro media hora antes de salir, sombrero de ala, y el deporte al aire libre pasa a la mañana o la tarde.",
    pt: "UV alto ({u}) — protetor solar de largo espectro meia hora antes de sair, chapéu de abas, e o desporto ao ar livre passa para a manhã ou o fim do dia.",
    it: "UV alto ({u}) — crema solare ad ampio spettro mezz'ora prima di uscire, cappello con tesa, e lo sport all'aperto slitta a mattina o sera.",
  },
  uv_mod: {
    ar: "أشعة معتدلة ({u}) — واقي شمس للبشرة الحساسة يفي بالغرض، ونشاط خارجي مريح ضمن جهدك المعتاد.",
    en: "Moderate UV ({u}) — sunscreen for sensitive skin does the job, and comfortable outdoor activity within your usual effort.",
    fr: "UV modérés ({u}) — une crème solaire pour peau sensible suffit, et une activité extérieure confortable dans ton effort habituel.",
    de: "Mäßige UV ({u}) — Sonnenschutz für empfindliche Haut genügt, und angenehme Aktivität im Freien im gewohnten Rahmen.",
    es: "UV moderado ({u}) — protector solar para piel sensible basta, y actividad al aire libre cómoda dentro de tu esfuerzo habitual.",
    pt: "UV moderado ({u}) — protetor solar para pele sensível chega, e atividade ao ar livre confortável dentro do esforço habitual.",
    it: "UV moderati ({u}) — la crema solare per pelli sensibili basta, e attività all'aperto comoda entro il tuo sforzo abituale.",
  },
  uv_low: {
    ar: "أشعة منخفضة ({u}) — لا حاجة لحماية خاصة اليوم؛ استمتع بالخارج بحرية.",
    en: "Low UV ({u}) — no special protection needed today; enjoy the outdoors freely.",
    fr: "UV faibles ({u}) — aucune protection particulière nécessaire aujourd'hui ; profite de l'extérieur librement.",
    de: "Niedrige UV ({u}) — heute ist kein besonderer Schutz nötig; genieß das Draußensein frei.",
    es: "UV bajo ({u}) — no necesitas protección especial hoy; disfruta del exterior con libertad.",
    pt: "UV baixo ({u}) — sem necessidade de proteção especial hoje; desfruta do exterior com liberdade.",
    it: "UV bassi ({u}) — nessuna protezione speciale necessaria oggi; goditi l'esterno liberamente.",
  },
  uv_best_add: {
    ar: " أفضل نافذة للجري والمشي اليوم بين {h1} و{h2}.",
    en: " The best window for running and walking today is between {h1} and {h2}.",
    fr: " La meilleure fenêtre pour courir et marcher aujourd'hui se situe entre {h1} et {h2}.",
    de: " Das beste Fenster für Laufen und Gehen liegt heute zwischen {h1} und {h2}.",
    es: " La mejor ventana para correr y caminar hoy es entre {h1} y {h2}.",
    pt: " A melhor janela para correr e caminhar hoje é entre {h1} e {h2}.",
    it: " La finestra migliore per correre e camminare oggi è tra {h1} e {h2}.",
  },

  /* ⑩ الملخص الشامل */
  sm_today: {
    ar: "الآن في {place}: {desc} بحرارة {t} (محسوسة {f}). حتى نهاية اليوم: عظمى {tmax} وصغرى {tmin}، واحتمال مطر {p}، ورياح {w} بهبّات {g}. {note}",
    en: "Right now in {place}: {desc} at {t} (feels like {f}). Through end of day: high {tmax}, low {tmin}, rain chance {p}, and winds {w} gusting {g}. {note}",
    fr: "En ce moment à {place} : {desc} à {t} (ressenti {f}). Jusqu'à la fin du jour : maximum {tmax}, minimum {tmin}, risque de pluie {p}, vent {w} avec rafales {g}. {note}",
    de: "Jetzt in {place}: {desc} bei {t} (gefühlt {f}). Bis Tagesende: {tmax} im Maximum, {tmin} im Minimum, Regenrisiko {p}, Wind {w} mit Böen {g}. {note}",
    es: "Ahora en {place}: {desc} a {t} (sensación {f}). Hasta el fin del día: máxima {tmax}, mínima {tmin}, probabilidad de lluvia {p}, y viento {w} con rachas {g}. {note}",
    pt: "Agora em {place}: {desc} a {t} (sensação {f}). Até ao fim do dia: máxima {tmax}, mínima {tmin}, probabilidade de chuva {p}, e vento {w} com rajadas {g}. {note}",
    it: "Ora a {place}: {desc} a {t} (percepita {f}). Fino a fine giornata: massima {tmax}, minima {tmin}, probabilità di pioggia {p}, e vento {w} con raffiche {g}. {note}",
  },
  sm_tonight: {
    ar: "الليلة في {place}: {desc} وصغرى {tmin} (محسوسة {f})، واحتمال مطر {p}، ورياح {w} بهبّات {g}. {note}",
    en: "Tonight in {place}: {desc} with a low of {tmin} (feels like {f}), rain chance {p}, and winds {w} gusting {g}. {note}",
    fr: "Cette nuit à {place} : {desc} avec un minimum de {tmin} (ressenti {f}), risque de pluie {p}, et vent {w} en rafales {g}. {note}",
    de: "Heute Nacht in {place}: {desc} mit {tmin} im Minimum (gefühlt {f}), Regenrisiko {p} und Wind {w} mit Böen {g}. {note}",
    es: "Esta noche en {place}: {desc} con mínima de {tmin} (sensación {f}), probabilidad de lluvia {p}, y viento {w} con rachas {g}. {note}",
    pt: "Esta noite em {place}: {desc} com mínima de {tmin} (sensação {f}), probabilidade de chuva {p}, e vento {w} com rajadas {g}. {note}",
    it: "Stanotte a {place}: {desc} con minima di {tmin} (percepita {f}), probabilità di pioggia {p}, e vento {w} con raffiche {g}. {note}",
  },
  sm_tomorrow: {
    ar: "غداً في {place}: {desc} بين {tmin} و{tmax} (محسوسة حتى {f})، واحتمال مطر {p}، ورياح {w} بهبّات {g}. {note}",
    en: "Tomorrow in {place}: {desc} between {tmin} and {tmax} (feels like up to {f}), rain chance {p}, and winds {w} gusting {g}. {note}",
    fr: "Demain à {place} : {desc} entre {tmin} et {tmax} (ressenti jusqu'à {f}), risque de pluie {p}, et vent {w} avec rafales {g}. {note}",
    de: "Morgen in {place}: {desc} zwischen {tmin} und {tmax} (gefühlt bis {f}), Regenrisiko {p} und Wind {w} mit Böen {g}. {note}",
    es: "Mañana en {place}: {desc} entre {tmin} y {tmax} (sensación de hasta {f}), probabilidad de lluvia {p}, y viento {w} con rachas {g}. {note}",
    pt: "Amanhã em {place}: {desc} entre {tmin} e {tmax} (sensação até {f}), probabilidade de chuva {p}, e vento {w} com rajadas {g}. {note}",
    it: "Domani a {place}: {desc} tra {tmin} e {tmax} (percepita fino a {f}), probabilità di pioggia {p}, e vento {w} con raffiche {g}. {note}",
  },
  sm_week: {
    ar: "أسبوع {place} باختصار: {n} أيام باحتمالات مطر، أدفأ يوم {d1} بعظمى {t1}، وأبرد ليلة {d2} بصغرى {t2}، وهبّات قصوى {g}. {note}",
    en: "{place}'s week in brief: {n} days with rain chances, the warmest day {d1} with a high of {t1}, the coldest night {d2} with a low of {t2}, and peak gusts {g}. {note}",
    fr: "La semaine de {place} en bref : {n} jours avec risques de pluie, le jour le plus chaud {d1} avec {t1}, la nuit la plus froide {d2} avec {t2}, et rafales maximales {g}. {note}",
    de: "{place}s Woche kurz: {n} Tage mit Regenchancen, der wärmste Tag {d1} mit {t1}, die kälteste Nacht {d2} mit {t2} und Spitzenböen {g}. {note}",
    es: "La semana de {place} en breve: {n} días con probabilidades de lluvia, el día más cálido {d1} con {t1}, la noche más fría {d2} con {t2}, y rachas máximas {g}. {note}",
    pt: "A semana de {place} em resumo: {n} dias com probabilidade de chuva, o dia mais quente {d1} com {t1}, a noite mais fria {d2} com {t2}, e rajadas máximas {g}. {note}",
    it: "La settimana di {place} in breve: {n} giorni con probabilità di pioggia, il giorno più caldo {d1} con {t1}, la notte più fredda {d2} con {t2}, e raffiche massime {g}. {note}",
  },
  note_rain:  { ar: "الخلاصة: خذ مظلة إن خرجت.", en: "Bottom line: take an umbrella if you head out.", fr: "En bref : prends un parapluie si tu sors.", de: "Kurz: nimm einen Schirm mit, wenn du rausgehst.", es: "En resumen: lleva paraguas si sales.", pt: "Em resumo: leva guarda-chuva se saíres.", it: "In breve: porta l'ombrello se esci." },
  note_heat:  { ar: "الخلاصة: ظلّ وماء ووقت خارج محسوب.", en: "Bottom line: shade, water and measured time outside.", fr: "En bref : ombre, eau et temps extérieur mesuré.", de: "Kurz: Schatten, Wasser und begrenzte Zeit draußen.", es: "En resumen: sombra, agua y tiempo exterior medido.", pt: "Em resumo: sombra, água e tempo lá fora medido.", it: "In breve: ombra, acqua e tempo fuori misurato." },
  note_calm:  { ar: "الخلاصة: يوم مريح للخروج والأنشطة.", en: "Bottom line: a comfortable day for going out and activities.", fr: "En bref : une journée confortable pour sortir et s'activer.", de: "Kurz: ein bequemer Tag für Ausflug und Aktivitäten.", es: "En resumen: un día cómodo para salir y hacer actividades.", pt: "Em resumo: um dia confortável para sair e fazer atividades.", it: "In breve: una giornata comoda per uscire e fare attività." },
  note_storm: { ar: "انتبه: نشاط رعدي متوقع — تابع التحديثات.", en: "Watch out: thunderstorm activity expected — keep an eye on updates.", fr: "Attention : activité orageuse attendue — suis les mises à jour.", de: "Achtung: Gewitteraktivität erwartet — halte die Updates im Blick.", es: "Atención: se prevé actividad tormentosa — sigue las actualizaciones.", pt: "Atenção: atividade trovoada prevista — acompanha as atualizações.", it: "Attenzione: prevista attività temporalesca — segui gli aggiornamenti." },
};

/* ── تسميات الواجهة الثابتة (نصوص عربية كمفاتيح — تُحقن في I18N_EXTRA) ──
   تلتقطها translateTree في app.js فور أي تبديل لغة، وتشمل مفتاحي navAi
   و dock_ai المطلوبين في مواصفة المرحلة (data-i18n على زر التبويب) */
const AI_STATIC = {
  "🤖 مَطَر AI": { ar: "🤖 مَطَر AI", en: "🤖 Matar AI", fr: "🤖 Matar IA", de: "🤖 Matar AI", es: "🤖 Matar IA", pt: "🤖 Matar IA", it: "🤖 Matar IA" },
  "مَطَر AI": { ar: "مَطَر AI", en: "Matar AI", fr: "Matar IA", de: "Matar AI", es: "Matar IA", pt: "Matar IA", it: "Matar IA" },
  navAi: { ar: "🤖 مَطَر AI", en: "🤖 Matar AI", fr: "🤖 Matar IA", de: "🤖 Matar AI", es: "🤖 Matar IA", pt: "🤖 Matar IA", it: "🤖 Matar IA" },
  dock_ai: { ar: "AI", en: "AI", fr: "AI", de: "AI", es: "AI", pt: "AI", it: "AI" },
  "مساعدك الأرصادي الذكي": { ar: "مساعدك الأرصادي الذكي", en: "Your smart weather advisor", fr: "Votre conseiller météo intelligent", de: "Dein intelligenter Wetterberater", es: "Tu asesor meteorológico inteligente", pt: "O seu consultor meteorológico inteligente", it: "Il tuo consulente meteo intelligente" },
  "اسأل عن أي شيء في الجو": { ar: "اسأل عن أي شيء في الجو", en: "Ask anything about the weather", fr: "Posez toutes vos questions météo", de: "Frag alles zum Wetter", es: "Pregunta lo que quieras sobre el clima", pt: "Pergunte qualquer coisa sobre o tempo", it: "Chiedi qualsiasi cosa sul meteo" },
  "مَطَر AI — مساعدك الأرصادي الذكي": { ar: "مَطَر AI — مساعدك الأرصادي الذكي", en: "Matar AI — Your Smart Weather Advisor", fr: "Matar IA — Votre conseiller météo intelligent", de: "Matar AI — Dein intelligenter Wetterberater", es: "Matar IA — Tu asesor meteorológico inteligente", pt: "Matar AI — O seu consultor meteorológico inteligente", it: "Matar AI — Il tuo consulente meteo intelligente" },
  "محرك استنتاج محلي 100٪ يقرأ بيانات النماذج السبعة والرادار وجودة الهواء لحظياً على جهازك — صفر استهلاك باقة إضافية وبلا مفاتيح API.": {
    ar: "محرك استنتاج محلي 100٪ يقرأ بيانات النماذج السبعة والرادار وجودة الهواء لحظياً على جهازك — صفر استهلاك باقة إضافية وبلا مفاتيح API.",
    en: "A 100% on-device reasoning engine reading the seven weather models, radar and air quality live on your device — zero extra data, no API keys.",
    fr: "Un moteur de raisonnement 100 % local qui lit les sept modèles, le radar et la qualité de l'air en direct sur votre appareil — zéro data supplémentaire, sans clé d'API.",
    de: "Eine 100 % lokale Schluss-Engine, die sieben Wettermodelle, Radar und Luftqualität live auf deinem Gerät liest — null zusätzliches Datenvolumen, keine API-Keys.",
    es: "Un motor de razonamiento 100 % local que lee los siete modelos, el radar y la calidad del aire en vivo en tu dispositivo — cero datos extra y sin claves de API.",
    pt: "Um motor de raciocínio 100 % local que lê os sete modelos, o radar e a qualidade do ar em direto no seu dispositivo — zero dados extra e sem chaves de API.",
    it: "Un motore di ragionamento 100 % locale che legge i sette modelli, il radar e la qualità dell'aria in diretta sul tuo dispositivo — zero dati extra e nessuna chiave API.",
  },
  "يحلل الطقس لحظياً على جهازك": { ar: "يحلل الطقس لحظياً على جهازك", en: "Analyzes the weather live on your device", fr: "Analyse la météo en direct sur votre appareil", de: "Analysiert das Wetter live auf deinem Gerät", es: "Analiza el clima en vivo en tu dispositivo", pt: "Analisa o tempo em direto no seu dispositivo", it: "Analizza il meteo in diretta sul tuo dispositivo" },
  "مسح المحادثة": { ar: "مسح المحادثة", en: "Clear chat", fr: "Effacer la discussion", de: "Chat löschen", es: "Borrar chat", pt: "Limpar conversa", it: "Cancella chat" },
  "اسأل مَطَر AI عن الطقس…": { ar: "اسأل مَطَر AI عن الطقس…", en: "Ask Matar AI about the weather…", fr: "Demandez à Matar IA la météo…", de: "Frag Matar AI nach dem Wetter…", es: "Pregunta a Matar IA por el clima…", pt: "Pergunte ao Matar IA sobre o tempo…", it: "Chiedi a Matar AI del meteo…" },
  "أرسل السؤال": { ar: "أرسل السؤال", en: "Send question", fr: "Envoyer la question", de: "Frage senden", es: "Enviar pregunta", pt: "Enviar pergunta", it: "Invia domanda" },
  "أسئلة سريعة مقترحة": { ar: "أسئلة سريعة مقترحة", en: "Suggested quick questions", fr: "Questions rapides suggérées", de: "Vorgeschlagene Schnellfragen", es: "Preguntas rápidas sugeridas", pt: "Perguntas rápidas sugeridas", it: "Domande rapide suggerite" },
};

/* حقن التسميات الثابتة في قاموس الترجمة العام (إن وُجد) — محصّن تماماً */
try {
  if (root.I18N_EXTRA && typeof root.I18N_EXTRA === "object") {
    Object.keys(AI_STATIC).forEach((k) => {
      if (!root.I18N_EXTRA[k]) root.I18N_EXTRA[k] = AI_STATIC[k];
    });
  }
} catch (e) { /* الترجمة اختيارية — لا تعطّل المحرك أبداً */ }

/* ترجمة قالب داخلي مع تعويض أماكن {x} — قلب حزمة اللغات السبع */
function aiT(key, params) {
  const entry = AI_T[key];
  let s = entry ? (entry[aiLang()] || entry.ar || key) : key;
  if (params && typeof params === "object") {
    s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? String(params[k]) : m));
  }
  return s;
}

/* ═══════════════════════════════════════════════════════════════════════════
   §2) جسر البيانات الحية (Data Bridge) — قراءة كاملة بلا أي شبكة
   ═══════════════════════════════════════════════════════════════════════════ */

/* الوصول الآمن لحالة التطبيق (state من app.js عبر النطاق المعجمي المشترك،
   أو root.state في بيئة الاختبار) — لا ReferenceError أبداً */
function aiState() {
  try { if (typeof state === "object" && state) return state; } catch (e) { /* لا شيء */ }
  return (typeof root.state === "object" && root.state) ? root.state : null;
}

/* شارات النماذج السبعة اللاتينية القصيرة لشريط الحالة (مثل: ECMWF 9km) */
const AI_MODEL_BADGES = {
  ecmwf: "ECMWF IFS 9km", ecmwf025: "ECMWF IFS 25km", mena_blend: "ECMWF + ICON",
  icon: "ICON 7km", gfs: "GFS 13km", ukmo: "UKMO 10km", bom: "ACCESS-G 12km",
  best_match: "Best Match",
};

function ai95ModelBadge(wx) {
  let key = null;
  try { if (wx && typeof wx.modelKey === "string") key = wx.modelKey; } catch (e) { /* لا شيء */ }
  if (!key) {
    try {
      const v = typeof root.localStorage !== "undefined" ? root.localStorage.getItem("matar_active_model") : null;
      if (v) key = v;
    } catch (e) { /* لا شيء */ }
  }
  return AI_MODEL_BADGES[key || "ecmwf"] || "ECMWF IFS 9km";
}

/* جلب بيانات الطقس: الحية أولاً ثم الكاش المعزول للنموذج النشط (v79) —
   الكاش بلا payload.modelKey مطابق يُرفض، والصلاحية 3 ساعات (24 أوفلاين) */
function ai95LoadWx() {
  const st = aiState();
  try {
    if (st && st.wx && st.wx.hourly && st.wx.hourly.time && st.wx.hourly.time.length) {
      return { wx: st.wx, air: st.air || null, place: st.place || null, from: "live" };
    }
  } catch (e) { /* نسقط إلى الكاش */ }
  try {
    if (typeof root.localStorage === "undefined") return null;
    let modelKey = null;
    try { modelKey = root.localStorage.getItem("matar_active_model") || "ecmwf"; } catch (e2) { modelKey = "ecmwf"; }
    const st2 = aiState();
    const place = (st2 && st2.place) || null;
    const la = Number(place && place.latitude), lo = Number(place && place.longitude);
    const lat = Number.isFinite(la) ? la.toFixed(3) : null;
    const lon = Number.isFinite(lo) ? lo.toFixed(3) : null;
    /* المرشح المباشر للموقع والنموذج الحاليين، ثم أحدث خانة صالحة لأي نموذج */
    const candidates = [];
    if (lat && lon) candidates.push(`matar:wx:${lat}:${lon}:${modelKey}`);
    const re = /^matar:wx:/;
    for (let i = 0; i < root.localStorage.length; i += 1) {
      const k = root.localStorage.key(i);
      if (k && re.test(k) && candidates.indexOf(k) < 0) candidates.push(k);
    }
    const now = Date.now();
    let best = null;
    for (const k of candidates) {
      let p = null;
      try { p = JSON.parse(root.localStorage.getItem(k) || "null"); } catch (e2) { p = null; }
      if (!p || !p.wx || !p.wx.hourly || !p.wx.hourly.time || !p.wx.hourly.time.length) continue;
      const ttl = (typeof navigator !== "undefined" && navigator.onLine === false) ? 24 * 3600e3 : 3 * 3600e3;
      if (now - (Number(p.ts) || 0) > ttl) continue;
      if (!best || (Number(p.ts) || 0) > (Number(best.ts) || 0)) best = p;
    }
    if (best) return { wx: best.wx, air: best.air || null, place: (best.place || place || null), from: "cache" };
  } catch (e) { /* الكاش اختياري */ }
  return null;
}

/* اسم الموقع الحالي بتسمية التطبيق (placeLabel من app.js إن وُجدت) */
function ai95PlaceName() {
  try {
    if (typeof placeLabel === "function") {
      const st = aiState();
      if (st && st.place) { const n = placeLabel(st.place); if (n) return n; }
    }
  } catch (e) { /* نسقط */ }
  const st = aiState();
  const p = st && st.place;
  if (p && p.name) return String(p.name);
  return "—";
}

/* ── فهرس ساعة «الآن» — نفس منطق adv94StartIndex في v94 (نواة نقية) ── */
function ai95StartIndex(wx) {
  const times = wx && wx.hourly && wx.hourly.time;
  if (!times || !times.length) return 0;
  const cur = wx.current && wx.current.time;
  if (cur) {
    const ch = String(cur).slice(0, 13);
    let idx = -1;
    for (let i = 0; i < times.length; i += 1) {
      if (String(times[i]).slice(0, 13) <= ch) idx = i;
      else break;
    }
    if (idx >= 0) return idx;
  }
  return 0;
}

/* قيم «الآن»: current أولاً ثم الساعة الحالية من المصفوفة الساعية */
function ai95Now(wx, air) {
  const h = (wx && wx.hourly) || {};
  const s = ai95StartIndex(wx);
  const at = (k) => (h[k] ? h[k][s] : undefined);
  const first = (...vals) => {
    for (const v of vals) if (v != null && Number.isFinite(Number(v))) return Number(v);
    return null;
  };
  const cur = (wx && wx.current) || {};
  return {
    t: first(cur.temperature_2m, at("temperature_2m")),
    feels: first(cur.apparent_temperature, at("apparent_temperature"), cur.temperature_2m, at("temperature_2m")),
    rh: first(cur.relative_humidity_2m, at("relative_humidity_2m")),
    wind: first(cur.wind_speed_10m, at("wind_speed_10m")),
    gust: first(cur.wind_gusts_10m, at("wind_gusts_10m")),
    vis: first(at("visibility")),
    prob: first(at("precipitation_probability")),
    code: first(cur.weather_code, at("weather_code")),
    isDay: first(cur.is_day, at("is_day"), 1),
    pm10: first(air && air.current && air.current.pm10),
    aqi: first(air && air.current && air.current.european_aqi),
  };
}

/* إحصاءات نافذة زمنية من فهارس الساعات — عناصر null تُتخطى بأمان */
function ai95WindowStats(wx, idxList) {
  const h = (wx && wx.hourly) || {};
  const out = {
    n: 0, tMin: null, tMax: null, appMin: null, appMax: null, gustsMax: 0, windMax: 0,
    probMax: 0, rainSum: 0, humSum: 0, humN: 0, visMin: null, uvMax: 0, cloudSum: 0, cloudN: 0,
    soilSum: 0, soilN: 0, etSum: 0, stormHours: 0, domCode: null,
  };
  const codeCount = {};
  for (let j = 0; j < idxList.length; j += 1) {
    const i = idxList[j];
    if (i == null || i < 0) continue;
    const t = h.temperature_2m ? Number(h.temperature_2m[i]) : NaN;
    if (Number.isFinite(t)) { out.tMin = out.tMin == null ? t : Math.min(out.tMin, t); out.tMax = out.tMax == null ? t : Math.max(out.tMax, t); }
    const a = h.apparent_temperature ? Number(h.apparent_temperature[i]) : NaN;
    if (Number.isFinite(a)) { out.appMin = out.appMin == null ? a : Math.min(out.appMin, a); out.appMax = out.appMax == null ? a : Math.max(out.appMax, a); }
    out.gustsMax = Math.max(out.gustsMax, Number(h.wind_gusts_10m ? h.wind_gusts_10m[i] : 0) || 0);
    out.windMax = Math.max(out.windMax, Number(h.wind_speed_10m ? h.wind_speed_10m[i] : 0) || 0);
    out.probMax = Math.max(out.probMax, Number(h.precipitation_probability ? h.precipitation_probability[i] : 0) || 0);
    out.rainSum += Number(h.precipitation ? h.precipitation[i] : 0) || 0;
    const rh = Number(h.relative_humidity_2m ? h.relative_humidity_2m[i] : NaN);
    if (Number.isFinite(rh)) { out.humSum += rh; out.humN += 1; }
    const v = Number(h.visibility ? h.visibility[i] : NaN);
    if (Number.isFinite(v)) out.visMin = out.visMin == null ? v : Math.min(out.visMin, v);
    out.uvMax = Math.max(out.uvMax, Number(h.uv_index ? h.uv_index[i] : 0) || 0);
    const cl = Number(h.cloud_cover ? h.cloud_cover[i] : NaN);
    if (Number.isFinite(cl)) { out.cloudSum += cl; out.cloudN += 1; }
    const m = Number(h.soil_moisture_3_to_9cm ? h.soil_moisture_3_to_9cm[i] : NaN);
    if (Number.isFinite(m)) { out.soilSum += m; out.soilN += 1; }
    out.etSum += Number(h.evapotranspiration ? h.evapotranspiration[i] : 0) || 0;
    const code = Number(h.weather_code ? h.weather_code[i] : 0) || 0;
    if (code >= 95) out.stormHours += 1;
    codeCount[code] = (codeCount[code] || 0) + 1;
    out.n += 1;
  }
  out.humAvg = out.humN ? out.humSum / out.humN : null;
  out.cloudAvg = out.cloudN ? out.cloudSum / out.cloudN : null;
  out.soilAvg = out.soilN ? (out.soilSum / out.soilN) * 100 : null; /* نسبة مئوية */
  /* الكود السائد: الأكثر تكراراً (والأعلى عند التساوي — يميل للاستقرار الرصدي) */
  let bestCode = null, bestN = -1;
  Object.keys(codeCount).forEach((c) => {
    const n = codeCount[c];
    if (n > bestN || (n === bestN && Number(c) > Number(bestCode))) { bestCode = c; bestN = n; }
  });
  out.domCode = bestCode != null ? Number(bestCode) : null;
  return out;
}

/* تاريخ الغد بصيغة YYYY-MM-DD (بإطار UTC ثابت للحساب فقط) */
function ai95NextDate(dayStr) {
  const d = new Date(`${dayStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() + 1);
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
function ai95Weekday(dayStr) {
  try {
    return new Intl.DateTimeFormat(aiLocale(), { weekday: "long", timeZone: "UTC" }).format(new Date(`${dayStr}T12:00:00Z`));
  } catch (e) { return String(dayStr); }
}

/* فهارس النافذة الزمنية المطلوبة من المصفوفة الساعية (توقيت المدينة نفسه) */
function ai95WindowIndices(wx, timeframe) {
  const times = (wx && wx.hourly && wx.hourly.time) || [];
  if (!times.length) return [];
  const s = ai95StartIndex(wx);
  const today = String(times[s]).slice(0, 10);
  const tomorrow = ai95NextDate(today);
  const hourOf = (i) => Number(String(times[i]).slice(11, 13));
  const dateOf = (i) => String(times[i]).slice(0, 10);
  const out = [];
  if (timeframe === "tonight") {
    for (let i = s; i < times.length; i += 1) {
      if ((dateOf(i) === today && hourOf(i) >= 18) || (tomorrow && dateOf(i) === tomorrow && hourOf(i) < 6)) out.push(i);
    }
  } else if (timeframe === "tomorrow") {
    for (let i = 0; i < times.length; i += 1) if (tomorrow && dateOf(i) === tomorrow) out.push(i);
    if (!out.length) { for (let i = s; i < times.length; i += 1) out.push(i); }
  } else if (timeframe === "week") {
    for (let i = s; i < times.length; i += 1) out.push(i); /* الأسبوع يُحلَّل من اليوميات أدناه */
  } else { /* today */
    for (let i = s; i < times.length; i += 1) if (dateOf(i) === today) out.push(i);
    if (out.length < 3) { out.length = 0; for (let i = s; i < Math.min(times.length, s + 12); i += 1) out.push(i); }
  }
  return out;
}

/* إحصاءات الأسبوع من المصفوفة اليومية (7 أيام من اليوم) */
function ai95WeekStats(wx) {
  const d = (wx && wx.daily) || {};
  const times = d.time || [];
  if (!times.length) return null;
  const timesH = (wx.hourly && wx.hourly.time) || [];
  let startIdx = 0;
  if (timesH.length) {
    const today = String(timesH[ai95StartIndex(wx)]).slice(0, 10);
    const found = times.indexOf(today);
    startIdx = found >= 0 ? found : 0;
  }
  const days = [];
  for (let i = startIdx; i < Math.min(startIdx + 7, times.length); i += 1) {
    days.push({
      date: times[i],
      tmax: Number(d.temperature_2m_max ? d.temperature_2m_max[i] : NaN),
      tmin: Number(d.temperature_2m_min ? d.temperature_2m_min[i] : NaN),
      rain: Number(d.precipitation_sum ? d.precipitation_sum[i] : NaN),
      prob: Number(d.precipitation_probability_max ? d.precipitation_probability_max[i] : NaN),
      gusts: Number(d.wind_gusts_10m_max ? d.wind_gusts_10m_max[i] : NaN),
      uv: Number(d.uv_index_max ? d.uv_index_max[i] : NaN),
      code: Number(d.weather_code ? d.weather_code[i] : NaN),
    });
  }
  if (!days.length) return null;
  let warmest = 0, coldest = 0, rainDays = 0, gustsAll = 0, probMax = 0;
  days.forEach((x, i) => {
    if (Number.isFinite(x.tmax) && x.tmax > (Number.isFinite(days[warmest].tmax) ? days[warmest].tmax : -Infinity)) warmest = i;
    if (Number.isFinite(x.tmin) && x.tmin < (Number.isFinite(days[coldest].tmin) ? days[coldest].tmin : Infinity)) coldest = i;
    if ((Number.isFinite(x.rain) && x.rain >= 0.5) || (Number.isFinite(x.prob) && x.prob >= 40)) rainDays += 1;
    if (Number.isFinite(x.gusts)) gustsAll = Math.max(gustsAll, x.gusts);
    if (Number.isFinite(x.prob)) probMax = Math.max(probMax, x.prob);
  });
  return { days, warmest, coldest, rainDays, gustsAll, probMax };
}

/* أفضل نافذة للخروج/الجري اليوم: درجة راعة مركبة (محسوسة قرب 20° + أشعة
   منخفضة + هبّات هادئة + مطر شبه معدوم) داخل ساعات الصباح والمساء المريحة */
function ai95BestOutdoorWindow(wx) {
  const h = (wx && wx.hourly) || {};
  const times = h.time || [];
  if (!times.length) return null;
  const s = ai95StartIndex(wx);
  const today = String(times[s]).slice(0, 10);
  let bestI = -1, bestScore = Infinity;
  for (let i = s; i < times.length; i += 1) {
    if (String(times[i]).slice(0, 10) !== today) break;
    const hour = Number(String(times[i]).slice(11, 13));
    if (hour < 5 || (hour > 11 && hour < 15) || hour > 20) continue;
    const app = Number(h.apparent_temperature ? h.apparent_temperature[i] : NaN);
    if (!Number.isFinite(app)) continue;
    const uv = Number(h.uv_index ? h.uv_index[i] : 0) || 0;
    const g = Number(h.wind_gusts_10m ? h.wind_gusts_10m[i] : 0) || 0;
    const p = Number(h.precipitation_probability ? h.precipitation_probability[i] : 0) || 0;
    const rain = Number(h.precipitation ? h.precipitation[i] : 0) || 0;
    const score = Math.abs(app - 20) + uv * 0.5 + g * 0.06 + p * 0.05 + rain * 3;
    if (score < bestScore) { bestScore = score; bestI = i; }
  }
  if (bestI < 0 || bestScore > 22) return null;
  const pad = (x) => String(x).padStart(2, "0");
  const h1 = Number(String(times[bestI]).slice(11, 13));
  const h2 = Math.min(h1 + 2, 23);
  const fmtHour = (x) => `${pad(x)}:00`;
  return { h1: fmtHour(h1), h2: fmtHour(h2) };
}

/* ── منسقات القيم (تحترم وحدة الحرارة وتنسيق أرقام التطبيق عند توفرهما) ── */
function aiNum(v, digits) {
  if (v == null || !Number.isFinite(Number(v))) return "—";
  try {
    if (typeof localNum === "function") return localNum(Number(v), digits || 0);
  } catch (e) { /* نسقط */ }
  return String(Number(Number(v).toFixed(digits || 0)));
}
function aiTemp(v) {
  if (v == null || !Number.isFinite(Number(v))) return "—";
  try {
    if (typeof tempText === "function") return tempText(Number(v));
  } catch (e) { /* نسقط */ }
  return `${Math.round(Number(v))}°`;
}
function aiPct(v) { return v == null || !Number.isFinite(Number(v)) ? "—" : `${aiNum(v)}${aiLang() === "ar" ? "٪" : "%"}`; }
function aiKmh(v) { return v == null || !Number.isFinite(Number(v)) ? "—" : `${aiNum(v)} ${aiT("u_kmh")}`; }
function aiMm(v) { return v == null || !Number.isFinite(Number(v)) ? "—" : `${aiNum(v, 1)} ${aiT("u_mm")}`; }
function aiKm(meters) {
  if (meters == null || !Number.isFinite(Number(meters))) return "—";
  const km = Number(meters) / 1000;
  return `${aiNum(km, km < 10 ? 1 : 0)} ${aiT("u_km")}`;
}
function aiDesc(code, cloud) {
  try {
    if (typeof wmoDesc === "function") return wmoDesc(code == null ? null : Number(code), cloud == null ? undefined : Number(cloud));
  } catch (e) { /* نسقط */ }
  return "—";
}
function aiEsc(s) {
  try {
    if (typeof escapeHtml === "function") return escapeHtml(s);
  } catch (e) { /* نسقط */ }
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* بناء سياق التحليل الكامل: الآن + النافذة الزمنية + الأسبوع + الموقع والنموذج */
function ai95BuildCtx(wx, air, place, timeframe) {
  return {
    tf: timeframe,
    tfLabel: aiT(`w_${timeframe}`),
    now: ai95Now(wx, air),
    win: ai95WindowStats(wx, ai95WindowIndices(wx, timeframe)),
    week: timeframe === "week" ? ai95WeekStats(wx) : null,
    todayWin: timeframe === "today" ? null : ai95WindowStats(wx, ai95WindowIndices(wx, "today")),
    best: ai95BestOutdoorWindow(wx),
    place: place || null,
    model: ai95ModelBadge(wx),
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   §3) محرك فهم اللغة الطبيعية (NLU) — 7 لغات + العامية المصرية
   ═══════════════════════════════════════════════════════════════════════════ */

/* تطبيع النص: تشكيل وتطويل عربي + توحيد الهمزات والألف والياء والتاء المربوطة
   + إزالة الترقيم + تطبيع الحروف اللاتينية الموسطة — قبل أي مطابقة */
function aiNorm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه")
    .replace(/[éèêë]/g, "e").replace(/[àâä]/g, "a").replace(/[ûü]/g, "u").replace(/[ôö]/g, "o").replace(/ç/g, "c").replace(/ñ/g, "n").replace(/í/g, "i").replace(/á/g, "a").replace(/ó/g, "o").replace(/ú/g, "u")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* مطابقة كلمة مفتاحية: العربية واللاتينية بتطبيع موحد — العربية باحتواء
   الجذري (يغطي البادئات: البس/هلبس/تلبس) واللاتينية بحدود كلمة صارمة */
function aiMatchKeyword(norm, kw) {
  if (!norm || !kw) return false;
  if (/[\u0600-\u06FF]/.test(kw)) return norm.indexOf(kw) >= 0;
  try { return new RegExp(`(^|\\s)${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`, "i").test(norm); } catch (e) { return norm.indexOf(kw) >= 0; }
}

/* قاموس النوايا العشر — [كلمة، وزن] والوزن الافتراضي 1 (المرساة القطاعية 2) */
const AI_INTENTS = [
  {
    id: "clothing",
    kw: [
      ["لبس", 1], ["ملابس", 1], ["لابس", 1], ["البس", 1], ["هلبس", 1], ["البسه", 1], ["اقمصه", 1], ["تيشيرت", 1], ["قميص", 1],
      ["جاكيت", 1], ["جاكت", 1], ["معطف", 1], ["كوت", 1], ["بلوفر", 1], ["سويتشرت", 1], ["تقيل", 1], ["خفيف", 1], ["شنتي", 1], ["بدله", 1],
      ["wear", 1], ["outfit", 1], ["clothes", 1], ["clothing", 1], ["jacket", 1], ["coat", 1], ["dress", 1], ["anziehen", 1], ["kleidung", 1],
      ["porter", 1], ["vêtement", 1], ["vetement", 1], ["ponerse", 1], ["ropa", 1], ["vestir", 1], ["vestido", 1], ["mettere", 1],
    ],
  },
  {
    id: "travel",
    kw: [
      ["سفر", 2], ["اسافر", 2], ["سافر", 2], ["رحله", 2], ["طريق", 2], ["طريقي", 2], ["سواقه", 2], ["سوق", 1], ["عربيه", 2], ["سياره", 2],
      ["سياقي", 1], ["قياده", 2], ["شبوره", 1], ["ضباب", 1], ["رؤيه", 1], ["رؤية الطريق", 2], ["كوبري", 1], ["محور", 1], ["مسافه", 1],
      ["travel", 2], ["trip", 2], ["road", 2], ["drive", 2], ["driving", 2], ["car", 2], ["journey", 2], ["route", 2], ["fog", 1], ["visibilité", 1],
      ["voyager", 2], ["route", 2], ["voiture", 2], ["conduire", 2], ["brouillard", 1], ["reise", 2], ["fahren", 2], ["auto", 2], ["straße", 2], ["nebel", 1],
      ["viajar", 2], ["carretera", 2], ["conducir", 2], ["coche", 2], ["niebla", 1], ["viaje", 2], ["viagem", 2], ["estrada", 2], ["conduzir", 2], ["carro", 2], ["nevoeiro", 1],
      ["viaggiare", 2], ["strada", 2], ["guidare", 2], ["autostrada", 2], ["nebbia", 1], ["viaggio", 2], ["macchina", 2],
    ],
  },
  {
    id: "agriculture",
    kw: [
      ["اروي", 2], ["روي", 2], ["سقي", 2], ["اسقي", 2], ["ريه", 2], ["زرع", 2], ["زراعه", 2], ["ارض", 1], ["محصول", 2], ["رش", 1],
      ["مبيد", 2], ["تربه", 2], ["مزرعه", 2], ["فدان", 2], ["شتلات", 2], ["تسميد", 2], ["بذر", 2], ["حصاد", 2], ["نشره", 1], ["وادي", 1],
      ["irrigate", 2], ["irrigation", 2], ["farm", 2], ["farming", 2], ["crop", 2], ["soil", 2], ["spray", 1], ["water plants", 2], ["field", 1], ["harvest", 2],
      ["irriguer", 2], ["irrigation", 2], ["ferme", 2], ["culture", 1], ["sol", 1], ["traiter", 1], ["récolte", 2], ["bewässern", 2], ["feld", 1], ["boden", 1], ["ernte", 2],
      ["regar", 2], ["riego", 2], ["granja", 2], ["cultivo", 2], ["suelo", 1], ["fumigar", 1], ["cosecha", 2], ["rega", 2], ["solo", 1], ["colheita", 2],
      ["irrigare", 2], ["irrigazione", 2], ["fattoria", 2], ["coltura", 2], ["suolo", 1], ["trattare", 1], ["raccolto", 2],
    ],
  },
  {
    id: "drone",
    kw: [
      ["درون", 2], ["درونز", 2], ["طياره", 1], ["طيران", 2], ["تصوير جوي", 2], ["كوادكوبتر", 2], ["فانتوم", 2], ["مركب طائر", 1], ["هبّات الطيران", 2],
      ["drone", 2], ["drones", 2], ["uav", 2], ["fly", 1], ["flying", 1], ["quadcopter", 2], ["aerial", 1], ["drohne", 2], ["drohnen", 2],
      ["drone", 2], ["voler", 1], ["aérien", 1], ["dron", 2], ["volar", 1], ["voar", 1],
    ],
  },
  {
    id: "marine",
    kw: [
      ["بحر", 2], ["شاطئ", 2], ["صيد", 2], ["سمك", 2], ["موج", 2], ["سباحه", 2], ["غطس", 2], ["مركب", 1], ["قارب", 2], ["ابحار", 2], ["نزل البحر", 2], ["ساحل", 2],
      ["sea", 2], ["fishing", 2], ["wave", 2], ["waves", 2], ["beach", 2], ["swim", 2], ["swimming", 2], ["boat", 2], ["sailing", 2], ["dive", 2],
      ["mer", 2], ["pêche", 2], ["vague", 2], ["plage", 2], ["nager", 2], ["bateau", 2], ["meer", 2], ["angeln", 2], ["welle", 2], ["strand", 2], ["schwimmen", 2], ["boot", 2],
      ["mar", 2], ["pesca", 2], ["ola", 2], ["olas", 2], ["playa", 2], ["nadar", 2], ["barco", 2],
      ["mare", 2], ["pesca", 2], ["onda", 2], ["onde", 2], ["spiaggia", 2], ["nuotare", 2], ["barca", 2],
    ],
  },
  {
    id: "rain",
    kw: [
      ["مطر", 1], ["امطار", 1], ["شتا", 2], ["شتاء", 1], ["هتمطر", 2], ["ينزل", 1], ["نزوله", 1], ["سحب", 1], ["غيوم", 1], ["مظله", 2], ["شمسيه", 1],
      ["غسيل", 2], ["انشر", 2], ["نشر الغسيل", 2], ["مطرية", 1], ["رشات", 1], ["نوة", 1],
      ["rain", 1], ["raining", 1], ["umbrella", 2], ["laundry", 2], ["shower", 1], ["showers", 1], ["pluie", 1], ["parapluie", 2], ["linge", 2], ["regen", 1], ["regenschirm", 2], ["wäsche", 2], ["wasche", 2],
      ["lluvia", 1], ["paraguas", 2], ["colada", 2], ["chuva", 1], ["guarda", 1], ["roupa", 2], ["pioggia", 1], ["ombrello", 2], ["bucato", 2],
    ],
  },
  {
    id: "wind_dust",
    kw: [
      ["رياح", 1], ["ريح", 1], ["هوا", 1], ["عاصفه", 2], ["عواصف", 2], ["تراب", 2], ["غبار", 2], ["خماسين", 2], ["حساسيه", 2], ["ربو", 2], ["زوبعه", 2], ["اتربه", 2],
      ["wind", 1], ["winds", 1], ["windy", 1], ["dust", 2], ["dusty", 2], ["storm", 2], ["sand", 1], ["allergy", 2], ["asthma", 2], ["vent", 1], ["poussière", 2], ["tempête", 2], ["allergie", 2],
      ["wind", 1], ["staub", 2], ["sturm", 2], ["allergie", 2], ["viento", 1], ["polvo", 2], ["tormenta", 2], ["alergia", 2], ["vento", 1], ["poeira", 2], ["tempestade", 2], ["alergia", 2],
      ["vento", 1], ["polvere", 2], ["tempesta", 2], ["allergia", 2],
    ],
  },
  {
    id: "temperature",
    kw: [
      ["حراره", 2], ["سقعه", 2], ["درجه", 1], ["جو", 1], ["حار", 1], ["حر", 1], ["سخن", 1], ["برد", 1], ["قارس", 1], ["عظمى", 1], ["صغري", 1], ["منخفضه", 1], ["مرتفعه", 1], ["انحراف", 1],
      ["temperature", 2], ["temp", 2], ["hot", 1], ["cold", 1], ["warm", 1], ["chilly", 1], ["freezing", 1], ["heat", 1], ["température", 2], ["chaud", 1], ["froid", 1], ["temperatur", 2], ["heiß", 1], ["kalt", 1],
      ["temperatura", 2], ["calor", 1], ["frío", 1], ["frio", 1], ["quente", 1], ["freddo", 1],
    ],
  },
  {
    id: "uv_health",
    kw: [
      ["شمس", 2], ["اشعه", 1], ["واقي شمس", 2], ["رياضه", 2], ["جري", 2], ["مشي", 1], ["دراجه", 1], ["تمارين", 2], ["حرق الشمس", 2], ["تسميق", 1], ["سباق", 1],
      ["uv", 2], ["sun", 1], ["sunscreen", 2], ["sport", 2], ["run", 2], ["running", 2], ["jog", 2], ["jogging", 2], ["walk", 1], ["walking", 1], ["exercise", 2], ["workout", 2], ["soleil", 1], ["crème solaire", 2], ["course", 1], ["courir", 2], ["sport", 2],
      ["sonne", 1], ["sonnenschutz", 2], ["laufen", 2], ["sport", 2], ["sol", 1], ["protector solar", 2], ["correr", 2], ["deporte", 2], ["sol", 1], ["protetor solar", 2], ["corrida", 2], ["desporto", 2], ["esporte", 2],
      ["sole", 1], ["crema solare", 2], ["correre", 2], ["corsa", 2], ["sport", 2], ["camminare", 1],
    ],
  },
  {
    id: "summary",
    kw: [
      ["ملخص", 2], ["توقعات", 1], ["اخبار الجو", 2], ["عامل ايه", 2], ["الوضع", 1], ["باختصار", 2], ["طقس", 1], ["الجو كله", 2], ["نظره", 1], ["كامل", 1],
      ["summary", 2], ["overview", 2], ["outlook", 2], ["forecast", 1], ["weather", 1], ["résumé", 2], ["resume", 1], ["météo", 1], ["meteo", 1], ["übersicht", 2], ["wetter", 1],
      ["resumen", 2], ["clima", 1], ["resumo", 2], ["tempo", 1], ["riepilogo", 2], ["meteo", 1],
    ],
  },
];

/* كلمات الإطار الزمني — أولوية: غداً ← الليلة ← الأسبوع ← اليوم (الافتراضي) */
const AI_TIMEFRAMES = [
  {
    id: "tomorrow",
    kw: ["غدا", "غداً", "بكره", "بكرة", "الصبح الجاي", "بكرة الصبح", "tomorrow", "demain", "morgen", "mañana", "manana", "amanhã", "amanha", "domani"],
  },
  {
    id: "tonight",
    kw: ["الليله", "بالليل", "في الليل", "الليلي", "المساء", "هالليله", "tonight", "this evening", "at night", "cette nuit", "ce soir", "heute nacht", "heute abend", "esta noche", "esta noite", "stanotte", "stasera"],
  },
  {
    id: "week",
    kw: ["الاسبوع", "السبوع", "الايام الجايه", "اللي جاي", "القادم", "week", "coming days", "semaine", "woche", "semana", "settimana", "próximos dias", "proximos dias"],
  },
];

const AI_GREETINGS = [
  "سلام", "مرحبا", "اهلا", "هاي", "هلو", "ازيك", "صباح الخير", "مساء الخير", "كيف حالك", "عامل ايه",
  "hello", "hi there", "hi", "hey", "good morning", "good evening", "bonjour", "salut", "coucou", "hallo", "guten tag",
  "hola", "buenos dias", "buenas", "ola", "oi", "ciao", "buongiorno", "buonasera",
];

/* تصنيف النية: أعلى مجموع أوزان يفوز، والتعادل لأسبق نية في الترتيب
   (الدرون قبل الرياح · الزراعة قبل المطر — مراسي قطاعية أقوى) */
function ai95DetectIntent(rawText) {
  const norm = aiNorm(rawText);
  if (!norm) return null;
  let best = null, bestScore = 0;
  for (const intent of AI_INTENTS) {
    let score = 0;
    for (const entry of intent.kw) {
      const kw = Array.isArray(entry) ? entry[0] : entry;
      const w = Array.isArray(entry) ? Number(entry[1]) || 1 : 1;
      if (aiMatchKeyword(norm, aiNorm(kw))) score += w;
    }
    if (score > bestScore) { bestScore = score; best = intent.id; }
  }
  return bestScore > 0 ? best : null;
}

/* استخراج الإطار الزمني بالأولوية: غداً ← الليلة ← الأسبوع ← اليوم */
function ai95DetectTimeframe(rawText) {
  const norm = aiNorm(rawText);
  if (!norm) return "today";
  for (const tf of AI_TIMEFRAMES) {
    for (const kw of tf.kw) {
      if (aiMatchKeyword(norm, aiNorm(kw))) return tf.id;
    }
  }
  return "today";
}

/* تحية خالصة: كلمة ترحيب مطابقة بلا أي نية مصنفة (أو رسالة قصيرة ودّية) */
function ai95IsGreeting(rawText) {
  const norm = aiNorm(rawText);
  if (!norm) return false;
  let hit = false;
  for (const g of AI_GREETINGS) {
    if (aiMatchKeyword(norm, aiNorm(g))) { hit = true; break; }
  }
  return hit && ai95DetectIntent(rawText) == null;
}

/* ═══════════════════════════════════════════════════════════════════════════
   §4) المحللات العشر (Analyzers) — حكم + كبسولات + نص + متابعات لكل نية
   العتبات مشتقة من نواة v94 نفسها (اتساق كامل مع بطاقات المستشار الأرصادي)
   ═══════════════════════════════════════════════════════════════════════════ */

const AI_VERDICT_RANK = { ok: 0, info: 1, warn: 2, danger: 3 };
function aiMaxVerdict(a, b) { return (AI_VERDICT_RANK[a] || 0) >= (AI_VERDICT_RANK[b] || 0) ? a : b; }
function aiNumOr(v, fallback) { return v != null && Number.isFinite(Number(v)) ? Number(v) : fallback; }

const AI_ANALYZERS = {

  /* ① الملابس والراحة الحرارية — فرع بالإحساس الفعلي + إضافة المطر */
  clothing(ctx) {
    const w = ctx.win || {};
    const nowF = ctx.now.feels;
    const rep = ctx.tf === "today" ? aiNumOr(nowF, w.appMax) : aiNumOr(w.appMax != null && w.appMin != null ? (w.appMax + w.appMin) / 2 : null, aiNumOr(nowF, 22));
    const gusts = aiNumOr(w.gustsMax, ctx.now.gust, 0);
    const prob = aiNumOr(w.probMax, ctx.now.prob, 0);
    const rh = aiNumOr(w.humAvg, ctx.now.rh, null);
    let verdict = "ok";
    if (rep >= 38 || aiNumOr(w.appMax, rep) >= 40 || rep <= 2) verdict = "danger";
    else if (rep >= 31 || rep <= 8 || gusts >= 38 || prob >= 55 || aiNumOr(w.stormHours, 0) >= 1) verdict = "warn";
    let key;
    if (rep < 9) key = "cl_cold";
    else if (rep < 16) key = "cl_cool";
    else if (rep < 24) key = "cl_mild";
    else if (rep < 30) key = "cl_warm";
    else if (rep < 38) key = "cl_hot";
    else key = "cl_heat";
    let text = aiT(key, { f: aiTemp(rep), h: aiPct(rh) });
    if (prob >= 40) text += aiT("cl_rain_add", { p: aiPct(prob) });
    return {
      verdict,
      chips: [
        ["c_feels", aiTemp(rep)],
        ["c_gusts", aiKmh(gusts)],
        ["c_prob", aiPct(prob)],
      ],
      text,
      follow: ["fq_umbrella", "fq_best_time", "fq_tonight"],
    };
  },

  /* ② السفر والطرق — الشبورة أولاً ثم العواصف فالهبّات فالمطر */
  travel(ctx) {
    const w = ctx.win || {};
    const vis = aiNumOr(w.visMin, ctx.now.vis, null);
    const gusts = aiNumOr(w.gustsMax, ctx.now.gust, 0);
    const prob = aiNumOr(w.probMax, ctx.now.prob, 0);
    const wind = aiNumOr(w.windMax, ctx.now.wind, 0);
    const rain = aiNumOr(w.rainSum, 0);
    const storm = aiNumOr(w.stormHours, 0);
    let verdict = "ok", key, params;
    if (vis != null && vis < 1000) { verdict = "danger"; key = "tr_fog"; params = { v: aiKm(vis) }; }
    else if (storm >= 1) { verdict = "danger"; key = "tr_storm"; params = { g: aiKmh(gusts) }; }
    else if (gusts >= 45) { verdict = "warn"; key = "tr_wind"; params = { g: aiKmh(gusts) }; }
    else if (prob >= 50 || rain >= 2) { verdict = "warn"; key = "tr_rain"; params = { p: aiPct(prob), mm: aiMm(rain) }; }
    else { key = "tr_ok"; params = { v: aiKm(vis != null ? vis : 10000), g: aiKmh(gusts), p: aiPct(prob) }; }
    return {
      verdict,
      chips: [
        ["c_vis", aiKm(vis)],
        ["c_gusts", aiKmh(gusts)],
        ["c_prob", aiPct(prob)],
        ["c_wind", aiKmh(wind)],
      ],
      text: aiT(key, params),
      follow: ["fq_tomorrow", "fq_best_time", "fq_dust"],
    };
  },

  /* ③ الزراعة والري — المطر القادم يجيب «أوقف الري»، والجفاف يستدعي الرية */
  agriculture(ctx) {
    const w = ctx.win || {};
    const soil = aiNumOr(w.soilAvg, null, null);
    const et = aiNumOr(w.etSum, null, null);
    const rain = aiNumOr(w.rainSum, 0);
    const prob = aiNumOr(w.probMax, ctx.now.prob, 0);
    const gusts = aiNumOr(w.gustsMax, ctx.now.gust, 0);
    const tmin = aiNumOr(w.tMin, null, null);
    let verdict = "ok", key;
    if (tmin != null && tmin <= 2) { verdict = "danger"; key = "ag_frost"; }
    else if (rain >= 2) { verdict = "info"; key = "ag_rain"; }
    else if (soil != null && soil < 20) { verdict = "warn"; key = "ag_dry"; }
    else { key = "ag_ok"; }
    let text = aiT(key, {
      m: soil != null ? `${aiNum(soil)}${aiLang() === "ar" ? "٪" : "%"}` : "—",
      e: et != null ? aiMm(et) : "—",
      mm: aiMm(rain),
      w: ctx.tfLabel,
      t: aiTemp(tmin),
    });
    if (gusts >= 20) text += aiT("ag_spray_add", { g: aiKmh(gusts) });
    return {
      verdict,
      chips: [
        ["c_soil", soil != null ? `${aiNum(soil)}${aiLang() === "ar" ? "٪" : "%"}` : "—"],
        ["c_et", et != null ? aiMm(et) : "—"],
        ["c_mm", aiMm(rain)],
        ["c_gusts", aiKmh(gusts)],
      ],
      text,
      follow: ["fq_spray", "fq_week", "fq_tomorrow"],
    };
  },

  /* ④ الدرونز والطيران الخفيف — الهبّات والرؤية والهطول فقط */
  drone(ctx) {
    const w = ctx.win || {};
    const gusts = aiNumOr(w.gustsMax, ctx.now.gust, 0);
    const wind = aiNumOr(w.windMax, ctx.now.wind, 0);
    const vis = aiNumOr(w.visMin, ctx.now.vis, null);
    const prob = aiNumOr(w.probMax, ctx.now.prob, 0);
    const storm = aiNumOr(w.stormHours, 0);
    let verdict = "ok", key;
    if (gusts >= 38 || storm >= 1 || (vis != null && vis < 2500)) { verdict = "danger"; key = "dr_danger"; }
    else if (gusts >= 25 || prob >= 40 || (vis != null && vis < 6000)) { verdict = "warn"; key = "dr_warn"; }
    else key = "dr_ok";
    return {
      verdict,
      chips: [
        ["c_gusts", aiKmh(gusts)],
        ["c_wind", aiKmh(wind)],
        ["c_vis", aiKm(vis)],
        ["c_prob", aiPct(prob)],
      ],
      text: aiT(key, { g: aiKmh(gusts), v: aiKm(vis != null ? vis : 10000), p: aiPct(prob) }),
      follow: ["fq_best_time", "fq_tomorrow", "fq_dust"],
    };
  },

  /* ⑤ البحر والصيد — الرياح المستدامة أساس الحكم على الموج */
  marine(ctx) {
    const w = ctx.win || {};
    const wind = aiNumOr(w.windMax, ctx.now.wind, 0);
    const gusts = aiNumOr(w.gustsMax, ctx.now.gust, 0);
    const prob = aiNumOr(w.probMax, ctx.now.prob, 0);
    const t = aiNumOr(ctx.now.t, w.tMax, null);
    let verdict = "ok", key;
    if (wind >= 35 || gusts >= 50) { verdict = "danger"; key = "ma_danger"; }
    else if (wind >= 20) { verdict = "warn"; key = "ma_warn"; }
    else key = "ma_ok";
    return {
      verdict,
      chips: [
        ["c_wind", aiKmh(wind)],
        ["c_gusts", aiKmh(gusts)],
        ["c_prob", aiPct(prob)],
        ["c_temp", aiTemp(t)],
      ],
      text: aiT(key, { w: aiKmh(wind), g: aiKmh(gusts), p: aiPct(prob) }),
      follow: ["fq_tonight", "fq_tomorrow", "fq_uv"],
    };
  },

  /* ⑥ الأمطار والسحب والغسيل — الجواب المباشر: نعم/رشّات/لا + نصيحة الغسيل */
  rain(ctx) {
    const w = ctx.win || {};
    const prob = aiNumOr(w.probMax, ctx.now.prob, 0);
    const rain = aiNumOr(w.rainSum, aiNumOr(ctx.now.prob, 0) >= 50 ? 0.5 : 0);
    const hum = aiNumOr(w.humAvg, ctx.now.rh, null);
    const cloud = aiNumOr(w.cloudAvg, null, null);
    const storm = aiNumOr(w.stormHours, 0);
    let verdict = "info", key;
    if (storm >= 1) { verdict = "danger"; key = "rn_storm"; }
    else if (prob >= 50 && rain >= 5) { verdict = "warn"; key = "rn_yes"; }
    else if (prob >= 50 || rain >= 1) { key = "rn_yes"; }
    else if (prob >= 25) { key = "rn_light"; }
    else { key = "rn_no"; }
    let text = aiT(key, {
      p: aiPct(prob), mm: aiMm(rain), w: ctx.tfLabel,
      c: cloud != null ? `${aiNum(cloud)}${aiLang() === "ar" ? "٪" : "%"}` : "—",
    });
    if (prob >= 40 || (hum != null && hum >= 75)) text += aiT("rn_laundry_bad", { h: aiPct(hum) });
    else if (prob < 30 && hum != null && hum < 60) text += aiT("rn_laundry_good", { h: aiPct(hum) });
    return {
      verdict,
      chips: [
        ["c_prob", aiPct(prob)],
        ["c_mm", aiMm(rain)],
        ["c_hum", aiPct(hum)],
        ["c_cloud", cloud != null ? `${aiNum(cloud)}${aiLang() === "ar" ? "٪" : "%"}` : "—"],
      ],
      text,
      follow: ["fq_laundry", "fq_tomorrow", "fq_week"],
    };
  },

  /* ⑦ الرياح والغبار — PM10 من جودة الهواء عند توفرها */
  wind_dust(ctx) {
    const w = ctx.win || {};
    const gusts = aiNumOr(w.gustsMax, ctx.now.gust, 0);
    const wind = aiNumOr(w.windMax, ctx.now.wind, 0);
    const pm10 = aiNumOr(ctx.now.pm10, null, null);
    const hum = aiNumOr(w.humAvg, ctx.now.rh, null);
    let verdict = "ok", key;
    if (gusts >= 55 || (pm10 != null && pm10 >= 150)) { verdict = "danger"; key = "wd_danger"; }
    else if (gusts >= 32 || (pm10 != null && pm10 >= 80)) { verdict = "warn"; key = "wd_warn"; }
    else key = "wd_ok";
    const chips = [["c_gusts", aiKmh(gusts)], ["c_wind", aiKmh(wind)]];
    if (pm10 != null) chips.push(["c_pm10", `${aiNum(pm10)} µg/m³`]);
    chips.push(["c_hum", aiPct(hum)]);
    return {
      verdict,
      chips,
      text: aiT(key, { g: aiKmh(gusts), w: aiKmh(wind), pm: pm10 != null ? `${aiNum(pm10)} µg/m³` : "—" }),
      follow: ["fq_best_time", "fq_tomorrow", "qp_summary"],
    };
  },

  /* ⑧ الحرارة والبرودة — مدى النافذة، وملخص الأسبوع لأدفأ وأبرد يوم */
  temperature(ctx) {
    const w = ctx.win || {};
    if (ctx.tf === "week" && ctx.week) {
      const wk = ctx.week;
      const warm = wk.days[wk.warmest] || {};
      const cold = wk.days[wk.coldest] || {};
      return {
        verdict: aiNumOr(warm.tmax, 0) >= 42 ? "danger" : aiNumOr(warm.tmax, 0) >= 38 || aiNumOr(cold.tmin, 0) <= 5 ? "warn" : "info",
        chips: [
          ["c_tmax", aiTemp(warm.tmax)],
          ["c_tmin", aiTemp(cold.tmin)],
          ["c_gusts", aiKmh(wk.gustsAll)],
          ["c_prob", aiPct(wk.probMax)],
        ],
        text: aiT("tp_week", {
          d1: ai95Weekday(warm.date), t1: aiTemp(warm.tmax),
          d2: ai95Weekday(cold.date), t2: aiTemp(cold.tmin),
          n: aiNum(wk.rainDays), g: aiKmh(wk.gustsAll),
        }),
        follow: ["fq_clothes", "fq_week", "fq_tomorrow"],
      };
    }
    const tmax = aiNumOr(w.tMax, ctx.now.t, null);
    const tmin = aiNumOr(w.tMin, ctx.now.t, null);
    const f1 = aiNumOr(w.appMin, ctx.now.feels, null);
    const f2 = aiNumOr(w.appMax, ctx.now.feels, null);
    let verdict = "info", key;
    if (tmax != null && tmax >= 42) { verdict = "danger"; key = "tp_heat_d"; }
    else if (tmax != null && tmax >= 38) { verdict = "warn"; key = "tp_heat_w"; }
    else if (tmin != null && tmin <= 5) { verdict = "warn"; key = "tp_cold_w"; }
    else key = "tp_ok";
    return {
      verdict,
      chips: [
        ["c_tmax", aiTemp(tmax)],
        ["c_tmin", aiTemp(tmin)],
        ["c_feels", f1 != null && f2 != null ? `${aiTemp(f1)} – ${aiTemp(f2)}` : aiTemp(f2)],
        ["c_prob", aiPct(aiNumOr(w.probMax, ctx.now.prob, 0))],
      ],
      text: aiT(key, { tmax: aiTemp(tmax), tmin: aiTemp(tmin), f: aiTemp(f2), f1: aiTemp(f1), f2: aiTemp(f2) }),
      follow: ["qp_clothes", "fq_tonight", "fq_tomorrow"],
    };
  },

  /* ⑨ الشمس والصحة والرياضة — UV مع ترقية الحكم بالحرارة وأفضل نافذة جري */
  uv_health(ctx) {
    const w = ctx.win || {};
    const uv = aiNumOr(w.uvMax, 0);
    const tmax = aiNumOr(w.tMax, ctx.now.t, null);
    let verdict = "ok", key;
    if (uv >= 11) { verdict = "danger"; key = "uv_extreme"; }
    else if (uv >= 8) { verdict = "warn"; key = "uv_high"; }
    else if (uv >= 3) { key = "uv_mod"; }
    else { key = "uv_low"; }
    if (tmax != null && tmax >= 42) { verdict = "danger"; key = uv >= 11 ? key : "tp_heat_d"; }
    else if (tmax != null && tmax >= 38 && verdict !== "danger") { verdict = "warn"; }
    let text = key === "tp_heat_d"
      ? aiT("tp_heat_d", { tmax: aiTemp(tmax), f: aiTemp(aiNumOr(w.appMax, tmax)) })
      : aiT(key, { u: aiNum(uv), tmax: aiTemp(tmax) });
    if (ctx.best && ctx.tf !== "week") text += aiT("uv_best_add", { h1: ctx.best.h1, h2: ctx.best.h2 });
    return {
      verdict,
      chips: [
        ["c_uv", aiNum(uv)],
        ["c_tmax", aiTemp(tmax)],
        ["c_feels", aiTemp(aiNumOr(w.appMax, ctx.now.feels, null))],
        ["c_hum", aiPct(aiNumOr(w.humAvg, ctx.now.rh, null))],
      ],
      text,
      follow: ["qp_run", "fq_uv", "fq_tomorrow"],
    };
  },

  /* ⑩ الملخص الشامل — جملة الآن + مدى النافذة + خلاصة سياقية */
  summary(ctx) {
    const w = ctx.win || {};
    const now = ctx.now;
    const gusts = aiNumOr(w.gustsMax, now.gust, 0);
    const wind = aiNumOr(w.windMax, now.wind, 0);
    const prob = aiNumOr(w.probMax, now.prob, 0);
    let key;
    if (ctx.tf === "week" && ctx.week) key = "sm_week";
    else if (ctx.tf === "tonight") key = "sm_tonight";
    else if (ctx.tf === "tomorrow") key = "sm_tomorrow";
    else key = "sm_today";
    const desc = aiDesc(ctx.tf === "today" ? now.code : w.domCode, w.cloudAvg);
    const storm = aiNumOr(w.stormHours, 0);
    const tmax = aiNumOr(w.tMax, now.t, null);
    const tmin = aiNumOr(w.tMin, now.t, null);
    /* الخلاصة السياقية: عاصف ← مطري ← حار ← مريح */
    let noteKey = "note_calm";
    if (storm >= 1) noteKey = "note_storm";
    else if (prob >= 50) noteKey = "note_rain";
    else if (tmax != null && tmax >= 38) noteKey = "note_heat";
    let verdict = "info";
    if (storm >= 2 || (tmax != null && tmax >= 42) || (w.visMin != null && w.visMin < 1000)) verdict = "danger";
    else if (storm >= 1 || (tmax != null && tmax >= 40) || gusts >= 50) verdict = "warn";
    const params = {
      place: ai95PlaceName(), desc, t: aiTemp(now.t), f: aiTemp(aiNumOr(now.feels, now.t, null)),
      tmax: aiTemp(tmax), tmin: aiTemp(tmin), p: aiPct(prob), w: aiKmh(wind), g: aiKmh(gusts),
      note: aiT(noteKey),
    };
    if (key === "sm_week" && ctx.week) {
      const wk = ctx.week;
      const warm = wk.days[wk.warmest] || {};
      const cold = wk.days[wk.coldest] || {};
      params.n = aiNum(wk.rainDays);
      params.d1 = ai95Weekday(warm.date); params.t1 = aiTemp(warm.tmax);
      params.d2 = ai95Weekday(cold.date); params.t2 = aiTemp(cold.tmin);
      params.g = aiKmh(wk.gustsAll);
      params.p = aiPct(wk.probMax);
    }
    return {
      verdict,
      chips: [
        ["c_temp", aiTemp(ctx.tf === "today" ? now.t : tmax)],
        ["c_feels", aiTemp(aiNumOr(now.feels, now.t, null))],
        ["c_prob", aiPct(prob)],
        ["c_gusts", aiKmh(gusts)],
      ],
      text: aiT(key, params),
      follow: ["qp_clothes", "fq_umbrella", "fq_week"],
    };
  },
};

/* ── الردود الاحتياطية: الترحيب · غير المصنّف · انتظار البيانات ── */
function ai95GreetingResponse() {
  const d = ai95LoadWx();
  const now = d ? ai95Now(d.wx, d.air) : null;
  return {
    verdict: "info",
    chips: now ? [
      ["c_temp", aiTemp(now.t)],
      ["c_feels", aiTemp(now.feels)],
      ["c_wind", aiKmh(now.wind)],
      ["c_prob", aiPct(now.prob)],
    ] : [],
    text: aiT("greet_body", {
      place: ai95PlaceName(),
      desc: now ? aiDesc(now.code, null) : "—",
      t: aiTemp(now ? now.t : null),
    }),
    follow: ["qp_clothes", "qp_travel", "qp_summary"],
  };
}

function ai95UnknownResponse() {
  const d = ai95LoadWx();
  const now = d ? ai95Now(d.wx, d.air) : null;
  return {
    verdict: "info",
    chips: now ? [
      ["c_temp", aiTemp(now.t)],
      ["c_feels", aiTemp(now.feels)],
      ["c_prob", aiPct(now.prob)],
      ["c_wind", aiKmh(now.wind)],
    ] : [],
    text: aiT("unknown_body", {
      desc: now ? aiDesc(now.code, null) : "—",
      t: aiTemp(now ? now.t : null),
      f: aiTemp(now ? now.feels : null),
    }),
    follow: ["qp_clothes", "qp_travel", "qp_rain"],
  };
}

function ai95NoDataResponse() {
  return {
    verdict: "info",
    chips: [],
    text: aiT("nodata_body"),
    follow: ["fq_retry"],
  };
}

/* ── نقطة الدخول التحليلية الموحدة (نقية — بلا DOM — قابلة للاختبار) ── */
function ai95Analyze(question) {
  const intent = ai95DetectIntent(question);
  const timeframe = ai95DetectTimeframe(question);
  if (intent == null) {
    return { intent: ai95IsGreeting(question) ? "greeting" : "unknown", timeframe, response: ai95IsGreeting(question) ? ai95GreetingResponse() : ai95UnknownResponse() };
  }
  const d = ai95LoadWx();
  if (!d) return { intent, timeframe, response: ai95NoDataResponse() };
  const ctx = ai95BuildCtx(d.wx, d.air, d.place, timeframe);
  const analyzer = AI_ANALYZERS[intent] || AI_ANALYZERS.summary;
  return { intent, timeframe, response: analyzer(ctx) };
}

/* ═══════════════════════════════════════════════════════════════════════════
   §5) واجهة المحادثة (Chat UI) — كل اللمس DOM محصّن بالغياب (بيئات الاختبار)
   ═══════════════════════════════════════════════════════════════════════════ */

const AI95_ROBOT_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="4.5" y="8" width="15" height="11.5" rx="3.4"/><circle cx="9.2" cy="13.6" r="1.25" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.6" r="1.25" fill="currentColor" stroke="none"/><path d="M12 8V5.2"/><circle cx="12" cy="4" r="1.3"/><path d="M8.6 16.6h6.8"/></svg>';

const AI95_DOM = { ready: false, stream: null, quick: null, form: null, input: null, welcomed: false, userAsked: false, pending: null };

function ai95El(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function ai95Stream() { return AI95_DOM.stream; }
function ai95Scroll() {
  const s = ai95Stream();
  if (s) { try { s.scrollTop = s.scrollHeight; } catch (e) { /* لا شيء */ } }
}

/* فقاعة المستخدم — محاذاة بداية السطر (RTL: اليمين) بتدرج التمييز الملكي */
function ai95AppendUser(text) {
  const s = ai95Stream();
  if (!s) return;
  const msg = ai95El("div", "ai95-msg ai95-msg-user");
  const bubble = ai95El("div", "ai95-bubble");
  bubble.textContent = String(text || "");
  msg.appendChild(bubble);
  s.appendChild(msg);
  ai95Scroll();
}

/* بطاقة رد مَطَر AI: ترويسة (أيقونة + اسم + شارة حكم) + كبسولات الأرقام
   الحية + نص التحليل (line-height 1.65) + أزرار متابعة سياقية */
function ai95AppendAI(response) {
  const s = ai95Stream();
  if (!s || !response) return;
  const v = response.verdict || "info";
  const card = ai95El("div", `ai95-card`);
  card.dataset.v = v;
  const head = ai95El("div", "ai95-card-head");
  head.innerHTML =
    `<span class="ai95-ai-ico" aria-hidden="true">${AI95_ROBOT_SVG}</span>` +
    `<strong class="ai95-card-name">${aiEsc(response.title || aiT("ai_name"))}</strong>` +
    `<span class="ai95-verdict" data-v="${v}">${aiEsc(aiT(`v_${v}`))}</span>`;
  card.appendChild(head);
  if (response.chips && response.chips.length) {
    const chips = ai95El("div", "ai95-chips");
    response.chips.slice(0, 4).forEach((c) => {
      if (!c || c[1] == null || c[1] === "—") return;
      chips.appendChild(ai95El("span", "ai95-chip", `<i>${aiEsc(aiT(c[0]))}:</i> <b>${aiEsc(String(c[1]))}</b>`));
    });
    if (chips.childElementCount) card.appendChild(chips);
  }
  const body = ai95El("p", "ai95-text");
  body.textContent = String(response.text || "");
  card.appendChild(body);
  if (response.follow && response.follow.length) {
    const follow = ai95El("div", "ai95-follow");
    response.follow.slice(0, 3).forEach((key) => {
      if (!AI_T[key]) return;
      const b = ai95El("button", "ai95-fbtn");
      b.type = "button";
      b.dataset.qkey = key;
      b.textContent = aiT(key);
      b.addEventListener("click", () => { ai95AskText(aiT(key)); });
      follow.appendChild(b);
    });
    if (follow.childElementCount) card.appendChild(follow);
  }
  const msg = ai95El("div", "ai95-msg ai95-msg-ai");
  msg.appendChild(card);
  s.appendChild(msg);
  ai95Scroll();
}

/* مؤشر الكتابة — نبضة 180ms بثلاث نقاط متتابعة (يحترم reduced-motion
   و html.low-end في طبقة v95 من style.css) */
function ai95ShowTyping() {
  const s = ai95Stream();
  if (!s) return null;
  const t = ai95El("div", "ai95-msg ai95-msg-ai ai95-typing");
  t.setAttribute("aria-hidden", "true");
  t.innerHTML = '<span class="ai95-tdot"></span><span class="ai95-tdot"></span><span class="ai95-tdot"></span><span class="sr-only">' + aiEsc(aiT("typing_sr")) + "</span>";
  s.appendChild(t);
  ai95Scroll();
  return t;
}

/* الرسالة الترحيبية الذكية التلقائية عند أول فتح للصفحة */
function ai95RenderWelcome() {
  const d = ai95LoadWx();
  const now = d ? ai95Now(d.wx, d.air) : null;
  ai95AppendAI({
    title: aiT("welcome_title"),
    verdict: "info",
    chips: now ? [
      ["c_temp", aiTemp(now.t)],
      ["c_feels", aiTemp(now.feels)],
      ["c_wind", aiKmh(now.wind)],
      ["c_prob", aiPct(now.prob)],
    ] : [],
    text: aiT("welcome_body", { model: d ? ai95ModelBadge(d.wx) : "—" }),
    follow: ["qp_clothes", "qp_travel", "qp_rain"],
  });
  AI95_DOM.welcomed = true;
}

/* اختيار الأسئلة السريعة الستة — متكيف مع الجو (مطر/غبار) واللغة معاً */
function ai95QuickKeys() {
  const keys = [];
  const d = ai95LoadWx();
  if (d) {
    const now = ai95Now(d.wx, d.air);
    const today = ai95WindowStats(d.wx, ai95WindowIndices(d.wx, "today"));
    const tomorrow = ai95WindowStats(d.wx, ai95WindowIndices(d.wx, "tomorrow"));
    const prob = Math.max(aiNumOr(today.probMax, 0), aiNumOr(tomorrow.probMax, 0), aiNumOr(now.prob, 0));
    const gusts = Math.max(aiNumOr(today.gustsMax, 0), aiNumOr(now.gust, 0));
    const pm10 = aiNumOr(now.pm10, null);
    if (prob >= 30) keys.push("qp_rain");
    if (gusts >= 28 || (pm10 != null && pm10 >= 70)) keys.push("qp_dust");
  }
  ["qp_summary", "qp_clothes", "qp_travel", "qp_irrig", "qp_drone"].forEach((k) => {
    if (keys.length < 6 && keys.indexOf(k) < 0) keys.push(k);
  });
  if (keys.length < 6 && keys.indexOf("qp_run") < 0) keys.push("qp_run");
  if (keys.length < 6 && keys.indexOf("qp_week") < 0) keys.push("qp_week");
  return keys.slice(0, 6);
}

function ai95Static(key) {
  const entry = AI_STATIC[key];
  return entry ? (entry[aiLang()] || entry.ar || key) : key;
}

function ai95RenderQuick() {
  const q = AI95_DOM.quick;
  if (!q) return;
  q.textContent = "";
  q.setAttribute("aria-label", ai95Static("أسئلة سريعة مقترحة"));
  ai95QuickKeys().forEach((key) => {
    const b = ai95El("button", "ai95-qbtn");
    b.type = "button";
    b.textContent = aiT(key);
    b.addEventListener("click", () => { ai95AskText(aiT(key)); });
    q.appendChild(b);
  });
}

/* شريط الحالة الحي: المدينة + النموذج النشط (لاتيني LTR) + الحرارة الحالية */
function ai95UpdateLive() {
  const p = document.getElementById("ai95-lc-place");
  const m = document.getElementById("ai95-lc-model");
  const t = document.getElementById("ai95-lc-temp");
  if (!p || !m || !t) return;
  const d = ai95LoadWx();
  const now = d ? ai95Now(d.wx, d.air) : null;
  const set = (el, val) => { const b = el.querySelector("b"); if (b) b.textContent = val; };
  set(p, ai95PlaceName());
  set(m, d ? ai95ModelBadge(d.wx) : "—");
  set(t, now ? aiTemp(now.t) : "—");
}

/* مسار السؤال الموحد: فقاعة مستخدم ← مؤشر كتابة قصير ← بطاقة الرد.
   عند غياب البيانات يُعلَّق السؤال (pending) ويعاد الرد عليه تلقائياً فور
   وصول قراءة النموذج عبر matar:data — بلا أي إعادة سؤال من المستخدم */
function ai95AskText(text) {
  text = String(text || "").trim().slice(0, 300);
  if (!text) return;
  AI95_DOM.userAsked = true;
  ai95AppendUser(text);
  const typing = ai95ShowTyping();
  const result = ai95Analyze(text);
  const delay = Math.min(640, Math.max(220, Math.round(200 + result.response.text.length * 1.2)));
  setTimeout(() => {
    if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
    ai95AppendAI(result.response);
    if (result.response.follow && result.response.follow.indexOf("fq_retry") >= 0) AI95_DOM.pending = text;
  }, delay);
}

function ai95RetryPending() {
  const q = AI95_DOM.pending;
  if (!q) return;
  AI95_DOM.pending = null;
  const typing = ai95ShowTyping();
  const result = ai95Analyze(q);
  setTimeout(() => {
    if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
    if (result.response.follow && result.response.follow.indexOf("fq_retry") >= 0) {
      AI95_DOM.pending = q; /* ما زالت البيانات غائبة — نبقي السؤال معلقاً */
      return;
    }
    ai95AppendAI(result.response);
  }, 320);
}

function ai95Clear() {
  const s = ai95Stream();
  if (!s) return;
  s.textContent = "";
  AI95_DOM.userAsked = false;
  AI95_DOM.pending = null;
  ai95RenderWelcome();
}

/* onShow: يستدعيه showPage("ai") في app.js — تحديث الحالة + ترحيب أول مرة */
function ai95OnShow() {
  ai95UpdateLive();
  ai95RenderQuick();
  if (!AI95_DOM.welcomed) ai95RenderWelcome();
  try {
    if (AI95_DOM.input && root.matchMedia && root.matchMedia("(min-width: 768px)").matches) AI95_DOM.input.focus({ preventScroll: true });
  } catch (e) { /* التركيز اختياري */ }
}

/* refreshLang: يستدعيه مستمع matar:language — ترجمة الثابت + إعادة بناء الحي */
function ai95RefreshLang() {
  const page = document.getElementById("page-ai");
  if (page) {
    try {
      if (typeof translateTree === "function") translateTree(page);
    } catch (e) { /* ترجمة التطبيق اختيارية */ }
    if (!AI95_DOM.userAsked && AI95_DOM.welcomed) {
      const s = ai95Stream();
      if (s) s.textContent = "";
      AI95_DOM.welcomed = false;
    }
  }
  ai95UpdateLive();
  ai95RenderQuick();
  if (!AI95_DOM.welcomed && AI95_DOM.stream) ai95RenderWelcome();
}

/* التهيئة: ربط العناصر والأحداث — مرة واحدة، وآمنة في غياب أي عنصر */
function ai95Init() {
  if (AI95_DOM.ready) return;
  if (typeof document === "undefined" || !document.getElementById) return;
  const stream = document.getElementById("ai95-stream");
  const quick = document.getElementById("ai95-quick");
  const form = document.getElementById("ai95-form");
  const input = document.getElementById("ai95-input");
  const clearBtn = document.getElementById("ai95-clear");
  if (!stream || !form || !input) return; /* الصفحة غير موجودة — المحرك يبقى قابلاً للاختبار */
  AI95_DOM.stream = stream;
  AI95_DOM.quick = quick;
  AI95_DOM.form = form;
  AI95_DOM.input = input;
  AI95_DOM.ready = true;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    ai95AskText(v);
  });
  if (clearBtn) clearBtn.addEventListener("click", ai95Clear);

  /* تحديث لحظي مع كل وصول بيانات (نموذج جديد/تبديل مدينة) وإعادة محاولة المعلق */
  document.addEventListener("matar:data", () => { ai95UpdateLive(); ai95RenderQuick(); ai95RetryPending(); });
  /* تبديل اللغة: إعادة بناء الواجهة الحية بالكامل باللغة الجديدة */
  document.addEventListener("matar:language", () => ai95RefreshLang());
  /* حدث التبويب الموحد (matar:tabchange من showPage في app.js) — حزام أمان
     فوق الاستدعاء المباشر window.MatarAI.onShow() */
  try {
    if (typeof root.addEventListener === "function") {
      root.addEventListener("matar:tabchange", (e) => {
        if (e && e.detail && e.detail.page === "ai") ai95OnShow();
      });
    }
  } catch (e) { /* الاستماع اختياري */ }

  ai95UpdateLive();
  ai95RenderQuick();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ai95Init, { once: true });
  else ai95Init();
}

/* ═══════════════════════════════════════════════════════════════════════════
   §6) الواجهة العامة window.MatarAI — يستدعيها app.js وتستدعيها الاختبارات
   ═══════════════════════════════════════════════════════════════════════════ */

const MatarAI = {
  version: "v95",
  ask: ai95AskText,
  onShow: ai95OnShow,
  refreshLang: ai95RefreshLang,
  clear: ai95Clear,
  engine: {
    t: aiT,
    lang: aiLang,
    normalize: aiNorm,
    detectIntent: ai95DetectIntent,
    detectTimeframe: ai95DetectTimeframe,
    isGreeting: ai95IsGreeting,
    analyze: ai95Analyze,
    loadWx: ai95LoadWx,
    buildCtx: ai95BuildCtx,
    windowStats: ai95WindowStats,
    windowIndices: ai95WindowIndices,
    weekStats: ai95WeekStats,
    bestOutdoorWindow: ai95BestOutdoorWindow,
    quickKeys: ai95QuickKeys,
    T: AI_T,
    STATIC: AI_STATIC,
    INTENTS: AI_INTENTS,
  },
};

try { root.MatarAI = MatarAI; } catch (e) { /* التصدير لا يكسر شيئاً */ }

})(typeof window !== "undefined" ? window : globalThis);
