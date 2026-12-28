// Every text the app shows, in the four languages it supports.

export const LANGS = ["pt", "en", "fr", "es"] as const;
export type Lang = (typeof LANGS)[number];
export type Localized = Record<Lang, string>;

export const LANG_COOKIE = "lang";

export function isLang(value: unknown): value is Lang {
  return LANGS.some((l) => l === value);
}

/** First supported language in the device's list; English when none is supported. */
export function detectLang(preferred: readonly string[]): Lang {
  for (const tag of preferred) {
    const code = tag.trim().slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return "en";
}

const pt = {
  decimal: "," as "," | ".",
  htmlLang: "pt-PT",
  meta: {
    home: {
      title: "Mapa das praias de Peniche: surf hoje",
      description:
        "Mapa das 16 praias de Peniche com as condições agora e a previsão de hoje às 08:00, 12:00, 16:00 e 19:00: ondas, vento, avisos de segurança e distância até ti.",
    },
    safety: {
      title: "Segurança no mar em Peniche",
      description:
        "Segurança balnear em Peniche: fundos de rocha e de areia, como sair de um agueiro, marés de hoje e contactos de emergência.",
    },
    partners: {
      title: "Parceiros e serviços locais em Peniche",
      description:
        "Serviços locais em Peniche: lavandarias self-service e parques de autocaravanas, com espaço para escolas de surf, alojamento, restaurantes e rent-a-car.",
    },
    privacy: {
      title: "Política de privacidade",
      description:
        "Que dados a app Peniche Surf & Mar trata, para quê e como podes exercer os teus direitos.",
    },
    terms: {
      title: "Termos de utilização",
      description:
        "Natureza indicativa das previsões, fontes, limites e contacto da Peniche Surf & Mar.",
    },
  },
  privacy: {
    title: "Política de privacidade",
    link: "Privacidade",
    back: "Voltar ao mapa",
    updated: (date: string) => `Última atualização: ${date}`,
    intro: "Explicamos de forma simples que dados tratamos, para quê e que direitos tens.",
    sections: [
      {
        title: "Quem trata os teus dados",
        paragraphs: [
          "A Peniche Surf & Mar é um projeto independente, gerido pelo seu autor. É ele o responsável pelo tratamento dos dados descritos nesta página.",
        ],
      },
      {
        title: "Que dados tratamos e porquê",
        paragraphs: [
          "Localização. Se deres permissão no telemóvel, usamos a tua posição para calcular a distância até às praias. A posição fica no teu dispositivo: não a enviamos nem a guardamos.",
          "Formulário de parceiros. Se pedires para anunciar o teu negócio, recebemos o nome, o nome do negócio, a categoria, o email, o telefone (opcional) e a mensagem (opcional). Usamo-los só para responder ao teu pedido, com base no teu consentimento. Ficam guardados na base de dados da app e são enviados por email ao responsável. Guardamo-los durante um máximo de 12 meses, para responder e acompanhar uma eventual parceria. Depois eliminamo-los.",
          "Feedback de praia. Se enviares uma correção no cartão de uma praia, recebemos a praia, o idioma, o modo e nível escolhidos, os vereditos e condições mostrados, as tuas respostas, a mensagem opcional e o email apenas se o deixares. Não recolhemos a tua localização neste feedback. Usamo-lo só para rever e corrigir a app, com base no teu consentimento ao enviar. Fica guardado na base de dados da app e é enviado por email ao responsável. Não é publicado. Guardamo-lo durante um máximo de 12 meses e depois eliminamo-lo.",
          "Idioma. Guardamos a tua escolha de idioma no teu dispositivo (cookie e armazenamento local, até 1 ano) para a app abrir na língua certa. Não identifica ninguém.",
          "Estatísticas. Usamos o Umami para contar visitas e cliques em botões (por exemplo, nos parceiros). Não usa cookies e foi concebido para não identificar pessoas. Respeitamos a opção «Não me rastrear» do teu navegador.",
        ],
      },
      {
        title: "Serviços externos",
        paragraphs: [
          "Para mostrar a previsão, o mapa e os tipos de letra, o teu navegador contacta serviços de terceiros: Open-Meteo (ondas, vento e marés), OpenStreetMap (mapa) e Google Fonts (tipos de letra). Na página de Parceiros, os cartões dos Serviços Essenciais mostram fotos guardadas na própria app e não contactam o Google. Só contactas o Google se abrires um link de direções ou de um parceiro, e aí passas para o Google Maps. Estes serviços podem ver o teu endereço IP, como em qualquer página da internet. Não lhes enviamos a tua localização.",
        ],
      },
      {
        title: "Os teus direitos",
        paragraphs: [
          "Podes pedir o acesso, a correção ou a eliminação dos teus dados, opor-te ao tratamento, pedir a limitação ou a portabilidade, e retirar o consentimento a qualquer momento. Se achares que os teus direitos não foram respeitados, podes apresentar queixa à Comissão Nacional de Proteção de Dados (cnpd.pt).",
        ],
      },
    ],
    contactTitle: "Contacto",
    contactEmail: (email: string) => `Para exercer os teus direitos, escreve para ${email}.`,
    contactForm:
      "Para exercer os teus direitos, usa o formulário «Anuncia aqui» no separador Parceiros e indica o assunto na mensagem.",
  },
  language: "Idioma",
  compassShort: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  compassName: ["Norte", "Nordeste", "Este", "Sudeste", "Sul", "Sudoeste", "Oeste", "Noroeste"],
  terms: {
    title: "Termos de utilização",
    link: "Termos",
    back: "Voltar ao mapa",
    intro: "O que esta app é, de onde vêm os dados e onde estão os limites.",
    sections: [
      {
        title: "Natureza indicativa",
        paragraphs: [
          "A Peniche Surf & Mar apresenta indicações segundo previsões e estimativas locais. Não garante segurança, condições do mar, disponibilidade do serviço nem que uma praia esteja adequada para ti.",
          "Confirma sempre a bandeira, as indicações do nadador-salvador e as condições reais no local. Em emergência, liga 112.",
        ],
      },
      {
        title: "Fontes e estimativas",
        paragraphs: [
          "Ondas e vento vêm da Open-Meteo, com dados sob licença CC BY 4.0. O modelo específico não está identificado na configuração atual.",
          "Todas as praias usam o mesmo ponto de previsão ao largo. A altura local e os vereditos são estimativas por exposição de cada praia, não medições nem regras oficiais.",
          "As marés são estimativas derivadas do nível do mar modelado, não uma tabela oficial. Os links da APA são referências oficiais externas; a qualidade da água não está integrada na app.",
        ],
      },
      {
        title: "Utilização aceitável",
        paragraphs: [
          "Usa a app para planear a tua ida à praia, sem a apresentar como garantia de segurança nem como fonte oficial. Não tentes perturbar o serviço nem usar os dados de forma enganosa.",
        ],
      },
      {
        title: "Responsável e contacto",
        paragraphs: ["Responsável: [NOME DO RESPONSÁVEL]. Contacto: usa o email indicado abaixo."],
      },
    ],
  },
  nav: {
    label: "Navegação principal",
    beaches: "Praias",
    safety: "Segurança",
    partners: "Parceiros",
  },
  system: {
    notFoundTitle: "Página não encontrada",
    notFoundText: "Esta página não existe ou foi movida.",
    home: "Voltar ao início",
    errorTitle: "A página não carregou",
    errorText: "Algo correu mal. Tenta outra vez ou volta ao início.",
    retry: "Tentar outra vez",
  },
  rating: {
    Ideal: "Ideal",
    Médio: "Médio",
    Difícil: "Difícil",
    Evitar: "Evitar",
    Fraco: "Fraco",
    "Sem onda": "Sem onda para surf",
  },
  level: { Iniciante: "Iniciante", Intermédio: "Intermédio", Avançado: "Avançado" },
  bath: { good: "Bom", caution: "Precaução", avoid: "Evitar", danger: "Perigoso" },
  reason: {
    noSurfSpot:
      "Esta praia quase não tem ondas e não é um spot de surf, mesmo com mar grande ao largo.",
    conditionalSpot:
      "Spot ocasional e abrigado: pode funcionar em condições certas, mas confirma no local antes de ir.",
    swellDirection: "A direção da ondulação não favorece esta praia; a onda chega muito reduzida.",
    belowSpotMinimum: "Ainda há pouca ondulação ao largo para este spot começar a funcionar.",
    tooBig: "Mar muito grande. Só para surfistas experientes.",
    aboveLevel: "Acima do teu nível nestas condições. Escolhe uma praia mais abrigada.",
    tooSmall: "Ondas demasiado pequenas para surfar.",
    strongBadWind: "Vento forte e de má direção. Mar desorganizado.",
    lightWind: "Vento fraco e ondas limpas.",
    favourableWind: "Vento de {wind} favorece esta praia.",
    badWind: "Vento de má direção para esta praia.",
    sideWind: "Vento lateral. Condições aceitáveis.",
    poorSea: "Vento bom, mas o mar não está no ponto.",
  },
  tide: { "Preia-mar": "Preia-mar", "Baixa-mar": "Baixa-mar" },
  day: { Hoje: "Hoje", Amanhã: "Amanhã" },
  home: {
    title: "Praias de Peniche",
    brandTagline: "A praia certa para o teu nível, agora.",
    modeLabel: "Atividade",
    surfMode: "Surf",
    swimMode: "Banho",
    levelLabel: "O teu nível de surf",
    chooseLevel: "Escolhe o teu nível.",
    sourceSafety: "Fonte e segurança",
    legend: "Verde = favorável à atividade escolhida; não garante segurança.",
    sourceNote:
      "Fonte: Open-Meteo, dados sob CC BY 4.0. O modelo específico não está identificado na configuração atual. Todas as praias usam o mesmo ponto de previsão ao largo; a diferença local é uma estimativa por exposição, não uma medição.",
    disclaimer:
      "Indicação segundo a previsão, não garantia de segurança. Confirma a bandeira, o nadador-salvador e as condições no local.",
    fetchedAt: (time: string) => `Previsão obtida às ${time} (hora de Lisboa).`,
    staleWarning: "Estes dados já têm algum tempo. Confirma antes de ir.",
    loadingMap: "A carregar o mapa...",
    loadingForecast: "A carregar a previsão do mar...",
    mapLabel: "Mapa das praias de Peniche",
    yourLocation: "A tua localização",
    slotsLabel: "Horário da previsão",
    now: "Agora",
    today: "Hoje",
    tomorrow: "Amanhã",
    listShort: "Lista",
    dayLabel: "Dia",
    forecastTomorrowAt: (clock: string) => `Previsão de amanhã às ${clock}`,
    retry: "Tentar outra vez",
    currentAt: (clock: string) => `Condições atuais • ${clock}`,
    forecastAt: (clock: string) => `Previsão das ${clock}`,
    waves: (height: string, period: number) => `Ondas ${height} m · ${period} s`,
    wind: (direction: string, speed: number) => `Vento ${direction} ${speed} km/h`,
    noForecast: "Previsão do mar indisponível agora",
    listView: "Ver em Lista",
    mapView: "Ver no Mapa",
    sortedNear: "Da mais próxima para a mais distante",
    sortedNorthSouth: "Praias de norte para sul",
    enableLocationSort: "Ativa a localização para ordenar as praias pela distância.",
    locationDenied:
      "Localização bloqueada. Ativa-a nas definições do telemóvel para veres as distâncias.",
    locationUnavailable: "Não foi possível obter a tua localização.",
    nearMe: "Perto de mim",
    distance: (km: string) => `a ${km} km de ti`,
  },
  sheet: {
    enableLocation: "Ativa a localização para veres a distância",
    close: "Fechar detalhe da praia",
    surf: "Surf",
    surfForLevel: (level: string) => `Surf para ${level}`,
    bath: "Banho / Família",
    recommendedLevel: "Nível recomendado",
    waveHeight: "Altura da onda",
    period: "Período",
    wind: "Vento",
    swell: "Ondulação",
    offshoreNote: (height: string) =>
      `Altura ao largo de Peniche. Nesta praia estimamos cerca de ${height} m.`,
    forecastFailed: "Não foi possível carregar a previsão do mar. Tenta mais tarde.",
    habitualTitle: "Carácter habitual da praia",
    manualTitle: "Parecer manual",
    manualUntil: (when: string, author: string) =>
      `Válido até ${when} · por ${author}. Não é garantia de segurança; confirma bandeira e nadador-salvador.`,
    bathReason: (local: string, period: number, status: string) =>
      `Estimativa local de ${local} m, período de ${period} s. ${status}`,
    bathGuarded: "Há nadador-salvador assegurado na época balnear; confirma a bandeira.",
    bathUnguarded: "Sem nadador-salvador assegurado.",
    bathOutOfSeason: "Fora da época balnear, sem nadador-salvador assegurado.",
    bathNotListed: "Vigilância não confirmada na lista oficial da APA.",
    safetyWarning: "Aviso de segurança",
    directions: "Abrir Direções no Google Maps",
    slotTitle: "Vaga Exclusiva Disponível",
    slotText: "Tens uma escola de surf ou negócio junto a esta praia? Destaca-te aqui.",
    slotButton: "Quero esta vaga",
    dataNote: "Dados meteorológicos atualizados automaticamente via Open-Meteo",
    aerialAlt: (name: string) => `Foto aérea de ${name}`,
    aerialCreditBefore:
      "Foto aérea ilustrativa (2025) — não mostra o mar de hoje. Fonte: Direção-Geral do Território (DGT), Ortofotos 2025, ",
    aerialCreditAfter: "; recorte e redimensionamento.",
    apaTitle: "Vigilância e época balnear",
    apaGuarded: "Praia de banhos com nadador-salvador durante a época balnear.",
    apaUnguarded:
      "Água balnear identificada pela APA, mas sem vigilância por nadador-salvador assegurada.",
    apaOutOfSeason: "Fora da época balnear: não há nadador-salvador assegurado.",
    apaNotListed:
      "Não encontrámos esta praia na lista oficial de águas balneares da APA para 2026. Confirma no local se há vigilância.",
    apaSeason: (from: string, to: string) => `Época balnear 2026: de ${from} a ${to}.`,
    apaFlag: "Confirma sempre a bandeira do dia no mastro e com o nadador-salvador.",
    apaLinkWater: "Qualidade da água (APA)",
    apaLinkRestrictions: "Desaconselhamentos e interdições de banho (APA)",
    apaSource: "Fonte: APA, Portaria n.º 204-A/2026/1. As datas de 2027 serão publicadas pela APA.",
  },
  safety: {
    title: "Segurança",
    subtitle: "O essencial para entrares e saíres do mar em segurança.",
    emergency: "Emergência",
    call112: "Ligar 112 (Emergência)",
    capitania: "Capitania do Porto de Peniche",
    capitaniaNote:
      "Capitania: 262 790 330, dias úteis das 09:00 às 12:30 e das 14:00 às 16:00. Em caso de perigo, liga sempre primeiro para o 112.",
    tidesTitle: "Marés em Peniche",
    tidesFailed: "Não foi possível carregar as marés agora. Tenta mais tarde.",
    tidesNote:
      "Horas estimadas a partir do nível do mar previsto pela Open-Meteo. Confirma na tabela de marés oficial do Instituto Hidrográfico antes de sair.",
    bottomTitle: "Fundo de rocha ou de areia?",
    rockTitle: "Fundo de rocha",
    rockText:
      "A onda quebra sempre no mesmo sítio e a água pode ter poucos centímetros na maré vazia. Usa botas, nunca mergulhes de cabeça e cai sempre de costas, com os braços a proteger a cabeça.",
    rockList: (names: string) => `Com rocha em Peniche: ${names}.`,
    sandTitle: "Fundo de areia",
    sandText:
      "É mais seguro para aprender, mas os bancos de areia mudam de sítio e criam agueiros. Ondas ocas podem atirar-te contra o fundo em pouca água.",
    sandList: (names: string) => `Com areia em Peniche: ${names}.`,
    ripSpotTitle: "Como identificar um agueiro",
    ripIntro: "Um agueiro é uma corrente de retorno que puxa da praia para o largo. Procura:",
    ripSigns: [
      "Uma faixa de água mais escura e calma entre zonas onde as ondas quebram.",
      "Espuma, algas ou areia a mover-se para fora, em direção ao mar.",
      "Água agitada ou ondulada num canal estreito.",
      "Um intervalo na linha de rebentação.",
    ],
    ripExitTitle: "Como sair de um agueiro",
    ripSteps: [
      "Mantém a calma e não lutes contra a corrente. Ela não te puxa para o fundo.",
      "Fica agarrado à prancha. É ela que te mantém a flutuar.",
      "Nada ou rema de lado, paralelo à praia, até saíres do canal.",
      "Quando sentires que a corrente abrandou, volta para a areia com a ajuda das ondas.",
      "Se não conseguires, flutua, levanta um braço e pede ajuda.",
    ],
    ripNote:
      "Se vires alguém em dificuldade, não entres na água sem meios. Liga 112 e avisa o nadador-salvador.",
  },
  partners: {
    title: "Parceiros",
    subtitle: "Negócios e serviços locais para quem usa a app.",
    categoriesLabel: "Categorias",
    category: {
      escolas: "Escolas de Surf",
      alojamento: "Alojamento Local",
      restaurantes: "Restaurantes & Cafés",
      mobilidade: "Rent-a-Car & Mobilidade",
      servicos: "Serviços Essenciais",
    },
    invite: "Espaço disponível para parceiros locais",
    inviteButton: "Anuncia aqui",
    serviceType: { laundry: "Lavandaria Self-Service", motorhome: "Parque de Autocaravanas" },
    openMaps: "Abrir no Google Maps",
    photoOf: "Foto de",
    advertise: "Tens um negócio em Peniche? Anuncia aqui",
  },
  feedback: {
    title: "Conheces esta praia? Ajuda a corrigir.",
    intro:
      "Feedback privado, sem conta. Nada é publicado e os vereditos não mudam automaticamente.",
    surfQuestion: "O veredito de surf está certo?",
    bathQuestion: "O veredito de banho está certo?",
    yes: "Sim",
    no: "Não",
    message: "O que está errado? (opcional)",
    messagePlaceholder: "Ex.: aqui quase não há ondas; é melhor para banho.",
    contact: "Email para respondermos (opcional)",
    contactNote: "Só usamos o email para responder a este feedback.",
    privacyLink: "Privacidade",
    send: "Enviar feedback",
    sending: "A enviar...",
    sentTitle: "Obrigado. Feedback recebido.",
    sentText: "Vamos rever esta praia. Nada foi publicado.",
    errors: {
      answer: "Responde a pelo menos uma pergunta ou escreve o que está errado.",
      email: "Indica um email válido ou deixa o campo vazio.",
      failed: "Não foi possível enviar. Tenta outra vez.",
      tooMany: "Recebemos muito feedback agora. Tenta mais tarde.",
    },
  },
  form: {
    title: "Anuncia o teu negócio",
    description: "Deixa os teus dados para apareceres no separador Parceiros.",
    name: "O teu nome",
    business: "Nome do negócio",
    category: "Categoria",
    categories: {
      "Escola de Surf": "Escola de Surf",
      Alojamento: "Alojamento",
      "Restaurante/Café": "Restaurante/Café",
      "Surf Shop": "Surf Shop",
      Outro: "Outro",
    },
    email: "Email",
    phone: "Telefone (opcional)",
    message: "Mensagem (opcional)",
    beachPrefill: (beach: string) => `Praia: ${beach}`,
    errors: {
      name: "Indica o teu nome.",
      businessName: "Indica o nome do negócio.",
      email: "Indica um email válido.",
      other: "Verifica os campos do formulário.",
      failed: "Não foi possível enviar o pedido. Tenta outra vez.",
      consent: "Para enviar, aceita a política de privacidade.",
      tooMany: "Recebemos muitos pedidos deste email. Tenta mais tarde.",
    },
    sending: "A enviar...",
    send: "Enviar pedido",
    sentTitle: "Pedido enviado",
    sentText: "Recebemos o teu pedido com os dados do teu negócio.",
    close: "Fechar",
    consentText: "Aceito que os meus dados sejam usados para responderem a este pedido, conforme a",
    consentLink: "política de privacidade",
  },
};

export type Messages = typeof pt;

const en: Messages = {
  decimal: ".",
  htmlLang: "en",
  meta: {
    home: {
      title: "Peniche beaches map: surf today",
      description:
        "Map of the 16 beaches of Peniche with conditions now and today's forecast at 08:00, 12:00, 16:00 and 19:00: waves, wind, safety warnings and distance from you.",
    },
    safety: {
      title: "Sea safety in Peniche",
      description:
        "Beach safety in Peniche: rock and sand bottoms, how to get out of a rip current, today's tides and emergency contacts.",
    },
    partners: {
      title: "Local partners and services in Peniche",
      description:
        "Local services in Peniche: self-service laundries and motorhome parks, with room for surf schools, accommodation, restaurants and car rental.",
    },
    privacy: {
      title: "Privacy policy",
      description:
        "What data the Peniche Surf & Mar app handles, why, and how you can use your rights.",
    },
    terms: {
      title: "Terms of use",
      description:
        "Indicative nature of the forecasts, sources, limits and contact for Peniche Surf & Mar.",
    },
  },
  privacy: {
    title: "Privacy policy",
    link: "Privacy",
    back: "Back to the map",
    updated: (date) => `Last updated: ${date}`,
    intro: "We explain in plain words what data we handle, why, and what rights you have.",
    sections: [
      {
        title: "Who handles your data",
        paragraphs: [
          "Peniche Surf & Mar is an independent project run by its author, who is responsible for handling the data described on this page.",
        ],
      },
      {
        title: "What data we handle and why",
        paragraphs: [
          "Location. If you allow it on your phone, we use your position to work out the distance to the beaches. The position stays on your device: we do not send it or store it.",
          "Partner form. If you ask to advertise your business, we receive your name, business name, category, email, phone (optional) and message (optional). We use them only to answer your request, based on your consent. They are kept in the app's database and emailed to the person in charge. We keep them for a maximum of 12 months, to answer and follow up on a possible partnership. After that we delete them.",
          "Beach feedback. If you send a correction from a beach card, we receive the beach, language, chosen mode and level, the verdicts and conditions shown, your answers, the optional message and your email only if you leave it. We do not collect your location in this feedback. We use it only to review and correct the app, based on your consent when sending. It is kept in the app database and emailed to the person in charge. It is not published. We keep it for a maximum of 12 months and then delete it.",
          "Language. We save your language choice on your device (a cookie and local storage, up to 1 year) so the app opens in the right language. It does not identify anyone.",
          'Statistics. We use Umami to count visits and button clicks (for example, on partners). It uses no cookies and was designed not to identify people. We respect your browser\'s "Do Not Track" setting.',
        ],
      },
      {
        title: "External services",
        paragraphs: [
          "To show the forecast, the map and the fonts, your browser contacts third-party services: Open-Meteo (waves, wind and tides), OpenStreetMap (map) and Google Fonts (fonts). On the Partners page, Essential Services cards show photos stored in the app itself and do not contact Google. You only contact Google if you open a directions link or a partner link, and then you move to Google Maps. These services can see your IP address, as on any web page. We do not send them your location.",
        ],
      },
      {
        title: "Your rights",
        paragraphs: [
          "You can ask for access to, correction or deletion of your data, object to its handling, ask for it to be restricted or moved, and withdraw your consent at any time. If you think your rights were not respected, you can complain to the Portuguese data protection authority, the Comissão Nacional de Proteção de Dados (cnpd.pt).",
        ],
      },
    ],
    contactTitle: "Contact",
    contactEmail: (email) => `To use your rights, write to ${email}.`,
    contactForm:
      'To use your rights, use the "Advertise here" form in the Partners tab and say what it is about in the message.',
  },
  language: "Language",
  compassShort: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
  compassName: [
    "North",
    "North-east",
    "East",
    "South-east",
    "South",
    "South-west",
    "West",
    "North-west",
  ],
  terms: {
    title: "Terms of use",
    link: "Terms",
    back: "Back to the map",
    intro: "What this app is, where its data comes from and where its limits are.",
    sections: [
      {
        title: "Indicative nature",
        paragraphs: [
          "Peniche Surf & Mar gives indications from forecasts and local estimates. It does not guarantee safety, sea conditions, service availability or that a beach suits you.",
          "Always check the flag, lifeguard guidance and real conditions on site. In an emergency, call 112.",
        ],
      },
      {
        title: "Sources and estimates",
        paragraphs: [
          "Waves and wind come from Open-Meteo, with data under the CC BY 4.0 licence. The specific model is not identified in the current setup.",
          "Every beach uses the same offshore forecast point. Local height and verdicts are exposure estimates, not measurements or official rules.",
          "Tides are estimates derived from modelled sea level, not an official table. APA links are external official references; water quality is not integrated into the app.",
        ],
      },
      {
        title: "Acceptable use",
        paragraphs: [
          "Use the app to plan your beach visit, without presenting it as a safety guarantee or official source. Do not disrupt the service or use its data misleadingly.",
        ],
      },
      {
        title: "Responsible party and contact",
        paragraphs: ["Responsible party: [NOME DO RESPONSÁVEL]. Contact: use the email below."],
      },
    ],
  },
  nav: { label: "Main navigation", beaches: "Beaches", safety: "Safety", partners: "Partners" },
  system: {
    notFoundTitle: "Page not found",
    notFoundText: "This page does not exist or has moved.",
    home: "Back to start",
    errorTitle: "The page did not load",
    errorText: "Something went wrong. Try again or go back to the start.",
    retry: "Try again",
  },
  rating: {
    Ideal: "Ideal",
    Médio: "Fair",
    Difícil: "Difficult",
    Evitar: "Avoid",
    Fraco: "Too small",
    "Sem onda": "No surf wave",
  },
  level: { Iniciante: "Beginner", Intermédio: "Intermediate", Avançado: "Advanced" },
  bath: { good: "Good", caution: "Caution", avoid: "Avoid", danger: "Dangerous" },
  reason: {
    noSurfSpot:
      "This beach has almost no waves and is not a surf spot, even when it is big offshore.",
    conditionalSpot:
      "An occasional, sheltered spot: it can work in the right conditions, but check on site before going.",
    swellDirection:
      "The swell direction does not favour this beach; the wave arrives much reduced.",
    belowSpotMinimum: "There is not enough offshore swell yet for this spot to start working.",
    tooBig: "Very big sea. Experienced surfers only.",
    aboveLevel: "Above your level in these conditions. Choose a more sheltered beach.",
    tooSmall: "Waves too small to surf.",
    strongBadWind: "Strong wind from the wrong direction. Messy sea.",
    lightWind: "Light wind and clean waves.",
    favourableWind: "{wind} wind favours this beach.",
    badWind: "Wind from the wrong direction for this beach.",
    sideWind: "Cross wind. Acceptable conditions.",
    poorSea: "Good wind, but the sea is not quite right.",
  },
  tide: { "Preia-mar": "High tide", "Baixa-mar": "Low tide" },
  day: { Hoje: "Today", Amanhã: "Tomorrow" },
  home: {
    title: "Beaches of Peniche",
    brandTagline: "The right beach for your level, now.",
    modeLabel: "Activity",
    surfMode: "Surf",
    swimMode: "Swimming",
    levelLabel: "Your surf level",
    chooseLevel: "Choose your level.",
    sourceSafety: "Source & safety",
    legend: "Green = favourable for the chosen activity; no safety guarantee.",
    sourceNote:
      "Source: Open-Meteo, data under CC BY 4.0. The specific model is not identified in the current setup. Every beach uses the same offshore forecast point; local differences are exposure estimates, not measurements.",
    disclaimer:
      "An indication from the forecast, not a safety guarantee. Check the flag, lifeguard and conditions on site.",
    fetchedAt: (time: string) => `Forecast obtained at ${time} (Lisbon time).`,
    staleWarning: "This data is getting old. Check again before you go.",
    loadingMap: "Loading the map...",
    loadingForecast: "Loading the sea forecast...",
    mapLabel: "Map of the Peniche beaches",
    yourLocation: "Your location",
    slotsLabel: "Forecast time",
    now: "Now",
    today: "Today",
    tomorrow: "Tomorrow",
    listShort: "List",
    dayLabel: "Day",
    forecastTomorrowAt: (clock) => `Tomorrow's forecast at ${clock}`,
    retry: "Try again",
    currentAt: (clock) => `Current conditions • ${clock}`,
    forecastAt: (clock) => `${clock} forecast`,
    waves: (height, period) => `Waves ${height} m · ${period} s`,
    wind: (direction, speed) => `Wind ${direction} ${speed} km/h`,
    noForecast: "Sea forecast unavailable right now",
    listView: "List view",
    mapView: "Map view",
    sortedNear: "Nearest to farthest",
    sortedNorthSouth: "Beaches from north to south",
    enableLocationSort: "Turn on location to sort the beaches by distance.",
    locationDenied: "Location blocked. Turn it on in your phone settings to see distances.",
    locationUnavailable: "We could not get your location.",
    nearMe: "Near me",
    distance: (km) => `${km} km from you`,
  },
  sheet: {
    enableLocation: "Turn on location to see the distance",
    close: "Close beach details",
    surf: "Surf",
    surfForLevel: (level: string) => `Surf for ${level}`,
    bath: "Swimming / Family",
    recommendedLevel: "Recommended level",
    waveHeight: "Wave height",
    period: "Period",
    wind: "Wind",
    swell: "Swell",
    offshoreNote: (height) => `Height off Peniche. At this beach we estimate about ${height} m.`,
    forecastFailed: "We could not load the sea forecast. Try again later.",
    habitualTitle: "Usual character of this beach",
    manualTitle: "Manual assessment",
    manualUntil: (when: string, author: string) =>
      `Valid until ${when} · by ${author}. Not a safety guarantee; check the flag and lifeguard.`,
    bathReason: (local: string, period: number, status: string) =>
      `Local estimate of ${local} m, ${period} s period. ${status}`,
    bathGuarded: "Lifeguard cover is assured in season; check the flag.",
    bathUnguarded: "No lifeguard cover is assured.",
    bathOutOfSeason: "Outside the bathing season, with no lifeguard assured.",
    bathNotListed: "Lifeguard cover is not confirmed on the official APA list.",
    safetyWarning: "Safety warning",
    directions: "Open Directions in Google Maps",
    slotTitle: "Exclusive Spot Available",
    slotText: "Do you have a surf school or business near this beach? Stand out here.",
    slotButton: "I want this spot",
    dataNote: "Weather data updated automatically via Open-Meteo",
    aerialAlt: (name: string) => `Aerial photo of ${name}`,
    aerialCreditBefore:
      "Illustrative aerial photo (2025) — does not show today's sea. Source: Direção-Geral do Território (DGT), Ortofotos 2025, ",
    aerialCreditAfter: "; cropped and resized.",
    apaTitle: "Lifeguards and bathing season",
    apaGuarded: "Lifeguard-supervised beach during the bathing season.",
    apaUnguarded: "Official bathing water (APA), but no lifeguard cover is guaranteed.",
    apaOutOfSeason: "Outside the bathing season: no lifeguard is guaranteed.",
    apaNotListed:
      "We couldn't find this beach on the official 2026 list of bathing waters (APA). Check on site whether there is lifeguard cover.",
    apaSeason: (from, to) => `Bathing season 2026: ${from} to ${to}.`,
    apaFlag: "Always check the day's flag on the mast and ask the lifeguard.",
    apaLinkWater: "Water quality (APA)",
    apaLinkRestrictions: "Bathing warnings and bans (APA)",
    apaSource: "Source: APA, Portaria 204-A/2026/1. The 2027 dates will be published by the APA.",
  },
  safety: {
    title: "Safety",
    subtitle: "The essentials for getting in and out of the sea safely.",
    emergency: "Emergency",
    call112: "Call 112 (Emergency)",
    capitania: "Peniche Port Authority (Capitania)",
    capitaniaNote:
      "Port Authority: 262 790 330, weekdays 09:00 to 12:30 and 14:00 to 16:00. In danger, always call 112 first.",
    tidesTitle: "Tides in Peniche",
    tidesFailed: "We could not load the tides right now. Try again later.",
    tidesNote:
      "Times estimated from the sea level forecast by Open-Meteo. Check the official tide table of the Instituto Hidrográfico before you go.",
    bottomTitle: "Rock or sand bottom?",
    rockTitle: "Rock bottom",
    rockText:
      "The wave always breaks in the same place and the water can be a few centimetres deep at low tide. Wear booties, never dive head first and always fall on your back, with your arms protecting your head.",
    rockList: (names) => `With rock in Peniche: ${names}.`,
    sandTitle: "Sand bottom",
    sandText:
      "It is safer for learning, but sandbanks shift and create rip currents. Hollow waves can throw you against the bottom in shallow water.",
    sandList: (names) => `With sand in Peniche: ${names}.`,
    ripSpotTitle: "How to spot a rip current",
    ripIntro: "A rip current pulls from the beach out to sea. Look for:",
    ripSigns: [
      "A darker, calmer strip of water between areas where waves are breaking.",
      "Foam, seaweed or sand moving outwards, towards the sea.",
      "Choppy or rippled water in a narrow channel.",
      "A gap in the line of breaking waves.",
    ],
    ripExitTitle: "How to get out of a rip current",
    ripSteps: [
      "Stay calm and do not fight the current. It does not pull you under.",
      "Hold on to your board. It keeps you afloat.",
      "Swim or paddle sideways, parallel to the beach, until you are out of the channel.",
      "When you feel the current ease, head back to the sand with the help of the waves.",
      "If you cannot, float, raise one arm and call for help.",
    ],
    ripNote:
      "If you see someone in trouble, do not go in without equipment. Call 112 and alert the lifeguard.",
  },
  partners: {
    title: "Partners",
    subtitle: "Local businesses and services for people using the app.",
    categoriesLabel: "Categories",
    category: {
      escolas: "Surf Schools",
      alojamento: "Local Accommodation",
      restaurantes: "Restaurants & Cafés",
      mobilidade: "Car Rental & Mobility",
      servicos: "Essential Services",
    },
    invite: "Space available for local partners",
    inviteButton: "Advertise here",
    serviceType: { laundry: "Self-Service Laundry", motorhome: "Motorhome Park" },
    openMaps: "Open in Google Maps",
    photoOf: "Photo of",
    advertise: "Do you have a business in Peniche? Advertise here",
  },
  feedback: {
    title: "Know this beach? Help us correct it.",
    intro:
      "Private feedback, no account. Nothing is published and verdicts do not change automatically.",
    surfQuestion: "Is the surf verdict right?",
    bathQuestion: "Is the bathing verdict right?",
    yes: "Yes",
    no: "No",
    message: "What is wrong? (optional)",
    messagePlaceholder: "E.g. there are almost no waves here; it is better for swimming.",
    contact: "Email if we may reply (optional)",
    contactNote: "We only use the email to reply to this feedback.",
    privacyLink: "Privacy",
    send: "Send feedback",
    sending: "Sending...",
    sentTitle: "Thank you. Feedback received.",
    sentText: "We will review this beach. Nothing was published.",
    errors: {
      answer: "Answer at least one question or write what is wrong.",
      email: "Enter a valid email or leave the field empty.",
      failed: "We could not send it. Please try again.",
      tooMany: "We have received a lot of feedback just now. Please try later.",
    },
  },
  form: {
    title: "Advertise your business",
    description: "Leave your details to appear in the Partners tab.",
    name: "Your name",
    business: "Business name",
    category: "Category",
    categories: {
      "Escola de Surf": "Surf School",
      Alojamento: "Accommodation",
      "Restaurante/Café": "Restaurant/Café",
      "Surf Shop": "Surf Shop",
      Outro: "Other",
    },
    email: "Email",
    phone: "Phone (optional)",
    message: "Message (optional)",
    beachPrefill: (beach) => `Beach: ${beach}`,
    errors: {
      name: "Enter your name.",
      businessName: "Enter the business name.",
      email: "Enter a valid email.",
      other: "Check the form fields.",
      failed: "We could not send your request. Try again.",
      consent: "To send, accept the privacy policy.",
      tooMany: "We received many requests from this email. Try again later.",
    },
    sending: "Sending...",
    send: "Send request",
    sentTitle: "Request sent",
    sentText: "We received your request with your business details.",
    close: "Close",
    consentText: "I agree that my data is used to answer this request, as described in the",
    consentLink: "privacy policy",
  },
};

const fr: Messages = {
  decimal: ",",
  htmlLang: "fr",
  meta: {
    home: {
      title: "Carte des plages de Peniche : surf aujourd'hui",
      description:
        "Carte des 16 plages de Peniche avec les conditions actuelles et les prévisions du jour à 08:00, 12:00, 16:00 et 19:00 : vagues, vent, alertes de sécurité et distance jusqu'à vous.",
    },
    safety: {
      title: "Sécurité en mer à Peniche",
      description:
        "Sécurité à la plage à Peniche : fonds rocheux et sableux, comment sortir d'un courant d'arrachement, marées du jour et contacts d'urgence.",
    },
    partners: {
      title: "Partenaires et services locaux à Peniche",
      description:
        "Services locaux à Peniche : laveries en libre-service et aires de camping-cars, avec de la place pour des écoles de surf, hébergements, restaurants et location de voitures.",
    },
    privacy: {
      title: "Politique de confidentialité",
      description:
        "Quelles données l'application Peniche Surf & Mar traite, pourquoi, et comment exercer vos droits.",
    },
    terms: {
      title: "Conditions d'utilisation",
      description:
        "Nature indicative des prévisions, sources, limites et contact de Peniche Surf & Mar.",
    },
  },
  privacy: {
    title: "Politique de confidentialité",
    link: "Confidentialité",
    back: "Retour à la carte",
    updated: (date) => `Dernière mise à jour : ${date}`,
    intro:
      "Nous expliquons simplement quelles données nous traitons, pourquoi, et quels sont vos droits.",
    sections: [
      {
        title: "Qui traite vos données",
        paragraphs: [
          "Peniche Surf & Mar est un projet indépendant, géré par son auteur, qui est responsable du traitement des données décrites sur cette page.",
        ],
      },
      {
        title: "Quelles données nous traitons et pourquoi",
        paragraphs: [
          "Localisation. Si vous l'autorisez sur votre téléphone, nous utilisons votre position pour calculer la distance jusqu'aux plages. La position reste sur votre appareil : nous ne l'envoyons pas et ne la conservons pas.",
          "Formulaire partenaires. Si vous demandez à faire connaître votre activité, nous recevons votre nom, le nom de l'entreprise, la catégorie, l'e-mail, le téléphone (facultatif) et le message (facultatif). Nous les utilisons uniquement pour répondre à votre demande, sur la base de votre consentement. Ils sont conservés dans la base de données de l'application et envoyés par e-mail au responsable. Nous les gardons au maximum 12 mois, pour répondre et suivre un éventuel partenariat. Ensuite, nous les supprimons.",
          "Avis sur une plage. Si vous envoyez une correction depuis la fiche d’une plage, nous recevons la plage, la langue, le mode et le niveau choisis, les verdicts et conditions affichés, vos réponses, le message facultatif et votre e-mail uniquement si vous le laissez. Nous ne recueillons pas votre localisation dans cet avis. Nous l’utilisons uniquement pour vérifier et corriger l’application, sur la base de votre consentement à l’envoi. Il est conservé dans la base de données de l’application et envoyé par e-mail au responsable. Il n’est pas publié. Nous le gardons au maximum 12 mois, puis nous le supprimons.",
          "Langue. Nous enregistrons votre choix de langue sur votre appareil (un cookie et le stockage local, jusqu'à 1 an) pour que l'application s'ouvre dans la bonne langue. Cela n'identifie personne.",
          "Statistiques. Nous utilisons Umami pour compter les visites et les clics sur les boutons (par exemple chez les partenaires). Il n'utilise pas de cookies et a été conçu pour ne pas identifier les personnes. Nous respectons l'option « Ne pas suivre » de votre navigateur.",
        ],
      },
      {
        title: "Services externes",
        paragraphs: [
          "Pour afficher les prévisions, la carte et les polices, votre navigateur contacte des services tiers : Open-Meteo (vagues, vent et marées), OpenStreetMap (carte) et Google Fonts (polices). Sur la page Partenaires, les cartes des Services essentiels montrent des photos stockées dans l'application elle-même et ne contactent pas Google. Vous ne contactez Google que si vous ouvrez un lien d'itinéraire ou de partenaire, et vous passez alors sur Google Maps. Ces services peuvent voir votre adresse IP, comme sur n'importe quel site web. Nous ne leur envoyons pas votre localisation.",
        ],
      },
      {
        title: "Vos droits",
        paragraphs: [
          "Vous pouvez demander l'accès, la rectification ou l'effacement de vos données, vous opposer à leur traitement, demander leur limitation ou leur portabilité, et retirer votre consentement à tout moment. Si vous pensez que vos droits n'ont pas été respectés, vous pouvez déposer une plainte auprès de l'autorité portugaise de protection des données, la Comissão Nacional de Proteção de Dados (cnpd.pt).",
        ],
      },
    ],
    contactTitle: "Contact",
    contactEmail: (email) => `Pour exercer vos droits, écrivez à ${email}.`,
    contactForm:
      "Pour exercer vos droits, utilisez le formulaire « Annoncez ici » de l'onglet Partenaires et indiquez l'objet dans le message.",
  },
  language: "Langue",
  compassShort: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  compassName: ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"],
  terms: {
    title: "Conditions d'utilisation",
    link: "Conditions",
    back: "Retour à la carte",
    intro: "Ce qu'est cette app, d'où viennent ses données et quelles sont ses limites.",
    sections: [
      {
        title: "Nature indicative",
        paragraphs: [
          "Peniche Surf & Mar donne des indications issues de prévisions et d'estimations locales. Elle ne garantit ni la sécurité, ni l'état de la mer, ni la disponibilité du service, ni qu'une plage vous convienne.",
          "Vérifiez toujours le drapeau, les consignes du maître-nageur et les conditions réelles sur place. En urgence, appelez le 112.",
        ],
      },
      {
        title: "Sources et estimations",
        paragraphs: [
          "Les vagues et le vent viennent d'Open-Meteo, avec des données sous licence CC BY 4.0. Le modèle précis n'est pas identifié dans la configuration actuelle.",
          "Toutes les plages utilisent le même point de prévision au large. La hauteur locale et les verdicts sont des estimations par exposition, pas des mesures ni des règles officielles.",
          "Les marées sont des estimations dérivées du niveau de la mer modélisé, pas une table officielle. Les liens APA sont des références officielles externes ; la qualité de l'eau n'est pas intégrée à l'app.",
        ],
      },
      {
        title: "Utilisation acceptable",
        paragraphs: [
          "Utilisez l'app pour préparer votre visite, sans la présenter comme une garantie de sécurité ni une source officielle. Ne perturbez pas le service et n'utilisez pas ses données de façon trompeuse.",
        ],
      },
      {
        title: "Responsable et contact",
        paragraphs: ["Responsable : [NOME DO RESPONSÁVEL]. Contact : utilisez l'email ci-dessous."],
      },
    ],
  },
  nav: {
    label: "Navigation principale",
    beaches: "Plages",
    safety: "Sécurité",
    partners: "Partenaires",
  },
  system: {
    notFoundTitle: "Page introuvable",
    notFoundText: "Cette page n'existe pas ou a été déplacée.",
    home: "Retour à l'accueil",
    errorTitle: "La page ne s'est pas chargée",
    errorText: "Un problème est survenu. Réessayez ou revenez à l'accueil.",
    retry: "Réessayer",
  },
  rating: {
    Ideal: "Idéal",
    Médio: "Moyen",
    Difícil: "Difficile",
    Evitar: "À éviter",
    Fraco: "Trop petit",
    "Sem onda": "Pas de vague de surf",
  },
  level: { Iniciante: "Débutant", Intermédio: "Intermédiaire", Avançado: "Avancé" },
  bath: { good: "Bon", caution: "Prudence", avoid: "À éviter", danger: "Dangereux" },
  reason: {
    noSurfSpot:
      "Cette plage n’a presque pas de vagues et n’est pas un spot de surf, même par grosse mer au large.",
    conditionalSpot:
      "Spot occasionnel et abrité : il peut fonctionner dans les bonnes conditions, mais vérifiez sur place avant d’y aller.",
    swellDirection:
      "La direction de la houle ne favorise pas cette plage ; la vague arrive très réduite.",
    belowSpotMinimum:
      "La houle au large est encore insuffisante pour que ce spot commence à fonctionner.",
    tooBig: "Mer très grosse. Réservé aux surfeurs expérimentés.",
    aboveLevel: "Au-dessus de votre niveau dans ces conditions. Choisissez une plage plus abritée.",
    tooSmall: "Vagues trop petites pour surfer.",
    strongBadWind: "Vent fort et mal orienté. Mer désordonnée.",
    lightWind: "Vent faible et vagues propres.",
    favourableWind: "Le vent de {wind} favorise cette plage.",
    badWind: "Vent mal orienté pour cette plage.",
    sideWind: "Vent latéral. Conditions acceptables.",
    poorSea: "Bon vent, mais la mer n'est pas au point.",
  },
  tide: { "Preia-mar": "Marée haute", "Baixa-mar": "Marée basse" },
  day: { Hoje: "Aujourd'hui", Amanhã: "Demain" },
  home: {
    title: "Plages de Peniche",
    brandTagline: "La bonne plage pour votre niveau, maintenant.",
    modeLabel: "Activité",
    surfMode: "Surf",
    swimMode: "Baignade",
    levelLabel: "Votre niveau de surf",
    chooseLevel: "Choisissez votre niveau.",
    sourceSafety: "Source et sécurité",
    legend: "Vert = favorable à l'activité choisie ; aucune garantie de sécurité.",
    sourceNote:
      "Source : Open-Meteo, données sous CC BY 4.0. Le modèle précis n'est pas identifié dans la configuration actuelle. Toutes les plages utilisent le même point de prévision au large ; la différence locale est une estimation par exposition, pas une mesure.",
    disclaimer:
      "Indication selon la prévision, pas une garantie de sécurité. Vérifiez le drapeau, le maître-nageur et les conditions sur place.",
    fetchedAt: (time: string) => `Prévision obtenue à ${time} (heure de Lisbonne).`,
    staleWarning: "Ces données datent un peu. Vérifiez avant de partir.",
    loadingMap: "Chargement de la carte...",
    loadingForecast: "Chargement des prévisions marines...",
    mapLabel: "Carte des plages de Peniche",
    yourLocation: "Votre position",
    slotsLabel: "Heure de la prévision",
    now: "Maintenant",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    listShort: "Liste",
    dayLabel: "Jour",
    forecastTomorrowAt: (clock) => `Prévisions de demain à ${clock}`,
    retry: "Réessayer",
    currentAt: (clock) => `Conditions actuelles • ${clock}`,
    forecastAt: (clock) => `Prévisions de ${clock}`,
    waves: (height, period) => `Vagues ${height} m · ${period} s`,
    wind: (direction, speed) => `Vent ${direction} ${speed} km/h`,
    noForecast: "Prévisions marines indisponibles pour le moment",
    listView: "Voir la liste",
    mapView: "Voir la carte",
    sortedNear: "De la plus proche à la plus éloignée",
    sortedNorthSouth: "Plages du nord au sud",
    enableLocationSort: "Activez la localisation pour trier les plages par distance.",
    locationDenied:
      "Localisation bloquée. Activez-la dans les réglages du téléphone pour voir les distances.",
    locationUnavailable: "Impossible d'obtenir votre position.",
    nearMe: "Près de moi",
    distance: (km) => `à ${km} km de vous`,
  },
  sheet: {
    enableLocation: "Activez la localisation pour voir la distance",
    close: "Fermer le détail de la plage",
    surf: "Surf",
    surfForLevel: (level: string) => `Surf pour ${level}`,
    bath: "Baignade / Famille",
    recommendedLevel: "Niveau recommandé",
    waveHeight: "Hauteur des vagues",
    period: "Période",
    wind: "Vent",
    swell: "Houle",
    offshoreNote: (height) =>
      `Hauteur au large de Peniche. Sur cette plage, nous estimons environ ${height} m.`,
    forecastFailed: "Impossible de charger les prévisions marines. Réessayez plus tard.",
    habitualTitle: "Caractère habituel de cette plage",
    manualTitle: "Avis manuel",
    manualUntil: (when: string, author: string) =>
      `Valable jusqu’à ${when} · par ${author}. Ce n’est pas une garantie de sécurité ; vérifie le drapeau et le maître-nageur.`,
    bathReason: (local: string, period: number, status: string) =>
      `Estimation locale de ${local} m, période de ${period} s. ${status}`,
    bathGuarded: "Surveillance assurée en saison ; vérifiez le drapeau.",
    bathUnguarded: "Aucune surveillance par maître-nageur n'est assurée.",
    bathOutOfSeason: "Hors saison balnéaire, sans maître-nageur assuré.",
    bathNotListed: "Surveillance non confirmée dans la liste officielle de l'APA.",
    safetyWarning: "Avertissement de sécurité",
    directions: "Ouvrir l'itinéraire dans Google Maps",
    slotTitle: "Emplacement exclusif disponible",
    slotText:
      "Vous avez une école de surf ou un commerce près de cette plage ? Mettez-vous en avant ici.",
    slotButton: "Je veux cet emplacement",
    dataNote: "Données météo mises à jour automatiquement via Open-Meteo",
    aerialAlt: (name: string) => `Photo aérienne de ${name}`,
    aerialCreditBefore:
      "Photo aérienne illustrative (2025) — ne montre pas la mer d'aujourd'hui. Source : Direção-Geral do Território (DGT), Ortofotos 2025, ",
    aerialCreditAfter: " ; recadrée et redimensionnée.",
    apaTitle: "Surveillance et saison balnéaire",
    apaGuarded: "Plage surveillée par un maître-nageur pendant la saison balnéaire.",
    apaUnguarded:
      "Eau de baignade officielle (APA), mais sans surveillance garantie par un maître-nageur.",
    apaOutOfSeason: "Hors saison balnéaire : aucun maître-nageur n'est garanti.",
    apaNotListed:
      "Nous n'avons pas trouvé cette plage dans la liste officielle 2026 des eaux de baignade (APA). Vérifiez sur place s'il y a une surveillance.",
    apaSeason: (from, to) => `Saison balnéaire 2026 : du ${from} au ${to}.`,
    apaFlag: "Vérifiez toujours le drapeau du jour sur le mât et auprès du maître-nageur.",
    apaLinkWater: "Qualité de l'eau (APA)",
    apaLinkRestrictions: "Déconseils et interdictions de baignade (APA)",
    apaSource: "Source : APA, Portaria 204-A/2026/1. Les dates de 2027 seront publiées par l'APA.",
  },
  safety: {
    title: "Sécurité",
    subtitle: "L'essentiel pour entrer dans la mer et en sortir en sécurité.",
    emergency: "Urgence",
    call112: "Appeler le 112 (Urgence)",
    capitania: "Capitainerie du port de Peniche",
    capitaniaNote:
      "Capitainerie : 262 790 330, en semaine de 09:00 à 12:30 et de 14:00 à 16:00. En cas de danger, appelez toujours d'abord le 112.",
    tidesTitle: "Marées à Peniche",
    tidesFailed: "Impossible de charger les marées pour le moment. Réessayez plus tard.",
    tidesNote:
      "Heures estimées à partir du niveau de la mer prévu par Open-Meteo. Vérifiez la table des marées officielle de l'Instituto Hidrográfico avant de partir.",
    bottomTitle: "Fond de roche ou de sable ?",
    rockTitle: "Fond de roche",
    rockText:
      "La vague casse toujours au même endroit et l'eau peut n'avoir que quelques centimètres à marée basse. Portez des chaussons, ne plongez jamais la tête la première et tombez toujours sur le dos, les bras protégeant la tête.",
    rockList: (names) => `Avec de la roche à Peniche : ${names}.`,
    sandTitle: "Fond de sable",
    sandText:
      "C'est plus sûr pour apprendre, mais les bancs de sable se déplacent et créent des courants d'arrachement. Les vagues creuses peuvent vous projeter contre le fond en eau peu profonde.",
    sandList: (names) => `Avec du sable à Peniche : ${names}.`,
    ripSpotTitle: "Comment repérer un courant d'arrachement",
    ripIntro: "Un courant d'arrachement entraîne de la plage vers le large. Cherchez :",
    ripSigns: [
      "Une bande d'eau plus sombre et plus calme entre des zones où les vagues cassent.",
      "De l'écume, des algues ou du sable qui partent vers le large.",
      "Une eau agitée ou ridée dans un chenal étroit.",
      "Une interruption dans la ligne des vagues qui déferlent.",
    ],
    ripExitTitle: "Comment sortir d'un courant d'arrachement",
    ripSteps: [
      "Restez calme et ne luttez pas contre le courant. Il ne vous entraîne pas vers le fond.",
      "Restez accroché à votre planche. C'est elle qui vous fait flotter.",
      "Nagez ou ramez sur le côté, parallèlement à la plage, jusqu'à sortir du chenal.",
      "Quand le courant faiblit, revenez vers le sable en vous aidant des vagues.",
      "Si vous n'y arrivez pas, flottez, levez un bras et demandez de l'aide.",
    ],
    ripNote:
      "Si vous voyez quelqu'un en difficulté, n'entrez pas dans l'eau sans matériel. Appelez le 112 et prévenez le maître-nageur.",
  },
  partners: {
    title: "Partenaires",
    subtitle: "Commerces et services locaux pour les utilisateurs de l'app.",
    categoriesLabel: "Catégories",
    category: {
      escolas: "Écoles de surf",
      alojamento: "Hébergement local",
      restaurantes: "Restaurants & Cafés",
      mobilidade: "Location de voitures & Mobilité",
      servicos: "Services essentiels",
    },
    invite: "Espace disponible pour les partenaires locaux",
    inviteButton: "Annoncez ici",
    serviceType: { laundry: "Laverie libre-service", motorhome: "Aire de camping-cars" },
    openMaps: "Ouvrir dans Google Maps",
    photoOf: "Photo de",
    advertise: "Vous avez un commerce à Peniche ? Annoncez ici",
  },
  feedback: {
    title: "Vous connaissez cette plage ? Aidez-nous à corriger.",
    intro:
      "Avis privé, sans compte. Rien n’est publié et les verdicts ne changent pas automatiquement.",
    surfQuestion: "Le verdict surf est-il juste ?",
    bathQuestion: "Le verdict baignade est-il juste ?",
    yes: "Oui",
    no: "Non",
    message: "Qu’est-ce qui est faux ? (facultatif)",
    messagePlaceholder: "Ex. : il n’y a presque pas de vagues ici ; c’est mieux pour se baigner.",
    contact: "E-mail si nous pouvons répondre (facultatif)",
    contactNote: "Nous utilisons l’e-mail uniquement pour répondre à cet avis.",
    privacyLink: "Confidentialité",
    send: "Envoyer l’avis",
    sending: "Envoi...",
    sentTitle: "Merci. Avis reçu.",
    sentText: "Nous allons vérifier cette plage. Rien n’a été publié.",
    errors: {
      answer: "Répondez à au moins une question ou écrivez ce qui est faux.",
      email: "Indiquez un e-mail valide ou laissez le champ vide.",
      failed: "Envoi impossible. Réessayez.",
      tooMany: "Nous avons reçu beaucoup d’avis à l’instant. Réessayez plus tard.",
    },
  },
  form: {
    title: "Annoncez votre commerce",
    description: "Laissez vos coordonnées pour apparaître dans l'onglet Partenaires.",
    name: "Votre nom",
    business: "Nom du commerce",
    category: "Catégorie",
    categories: {
      "Escola de Surf": "École de surf",
      Alojamento: "Hébergement",
      "Restaurante/Café": "Restaurant/Café",
      "Surf Shop": "Surf shop",
      Outro: "Autre",
    },
    email: "E-mail",
    phone: "Téléphone (facultatif)",
    message: "Message (facultatif)",
    beachPrefill: (beach) => `Plage : ${beach}`,
    errors: {
      name: "Indiquez votre nom.",
      businessName: "Indiquez le nom du commerce.",
      email: "Indiquez un e-mail valide.",
      other: "Vérifiez les champs du formulaire.",
      failed: "Impossible d'envoyer la demande. Réessayez.",
      consent: "Pour envoyer, acceptez la politique de confidentialité.",
      tooMany: "Nous avons reçu beaucoup de demandes de cet e-mail. Réessayez plus tard.",
    },
    sending: "Envoi...",
    send: "Envoyer la demande",
    sentTitle: "Demande envoyée",
    sentText: "Nous avons reçu votre demande avec les informations de votre commerce.",
    close: "Fermer",
    consentText:
      "J'accepte que mes données soient utilisées pour répondre à cette demande, conformément à la",
    consentLink: "politique de confidentialité",
  },
};

const es: Messages = {
  decimal: ",",
  htmlLang: "es",
  meta: {
    home: {
      title: "Mapa de las playas de Peniche: surf hoy",
      description:
        "Mapa de las 16 playas de Peniche con las condiciones ahora y la previsión de hoy a las 08:00, 12:00, 16:00 y 19:00: olas, viento, avisos de seguridad y distancia hasta ti.",
    },
    safety: {
      title: "Seguridad en el mar en Peniche",
      description:
        "Seguridad en la playa en Peniche: fondos de roca y de arena, cómo salir de una corriente de resaca, mareas de hoy y contactos de emergencia.",
    },
    partners: {
      title: "Socios y servicios locales en Peniche",
      description:
        "Servicios locales en Peniche: lavanderías de autoservicio y áreas de autocaravanas, con espacio para escuelas de surf, alojamiento, restaurantes y alquiler de coches.",
    },
    privacy: {
      title: "Política de privacidad",
      description:
        "Qué datos trata la app Peniche Surf & Mar, para qué y cómo puedes ejercer tus derechos.",
    },
    terms: {
      title: "Términos de uso",
      description:
        "Naturaleza indicativa de las previsiones, fuentes, límites y contacto de Peniche Surf & Mar.",
    },
  },
  privacy: {
    title: "Política de privacidad",
    link: "Privacidad",
    back: "Volver al mapa",
    updated: (date) => `Última actualización: ${date}`,
    intro: "Explicamos de forma sencilla qué datos tratamos, para qué y qué derechos tienes.",
    sections: [
      {
        title: "Quién trata tus datos",
        paragraphs: [
          "Peniche Surf & Mar es un proyecto independiente, gestionado por su autor, que es el responsable del tratamiento de los datos descritos en esta página.",
        ],
      },
      {
        title: "Qué datos tratamos y por qué",
        paragraphs: [
          "Ubicación. Si lo permites en tu móvil, usamos tu posición para calcular la distancia hasta las playas. La posición se queda en tu dispositivo: no la enviamos ni la guardamos.",
          "Formulario de socios. Si pides anunciar tu negocio, recibimos tu nombre, el nombre del negocio, la categoría, el correo, el teléfono (opcional) y el mensaje (opcional). Los usamos solo para responder a tu solicitud, con base en tu consentimiento. Se guardan en la base de datos de la app y se envían por correo al responsable. Los conservamos como máximo 12 meses, para responder y atender una posible colaboración. Después los eliminamos.",
          "Opinión sobre una playa. Si envías una corrección desde la ficha de una playa, recibimos la playa, el idioma, el modo y nivel elegidos, los veredictos y condiciones mostrados, tus respuestas, el mensaje opcional y tu correo solo si lo dejas. No recogemos tu ubicación en esta opinión. La usamos solo para revisar y corregir la app, con base en tu consentimiento al enviarla. Se guarda en la base de datos de la app y se envía por correo al responsable. No se publica. La conservamos como máximo 12 meses y después la eliminamos.",
          "Idioma. Guardamos tu elección de idioma en tu dispositivo (una cookie y el almacenamiento local, hasta 1 año) para que la app se abra en el idioma correcto. No identifica a nadie.",
          "Estadísticas. Usamos Umami para contar visitas y clics en botones (por ejemplo, en los socios). No usa cookies y está pensado para no identificar a las personas. Respetamos la opción «No rastrear» de tu navegador.",
        ],
      },
      {
        title: "Servicios externos",
        paragraphs: [
          "Para mostrar la previsión, el mapa y las fuentes, tu navegador contacta con servicios de terceros: Open-Meteo (olas, viento y mareas), OpenStreetMap (mapa) y Google Fonts (fuentes). En la página de Socios, las tarjetas de Servicios Esenciales muestran fotos guardadas en la propia app y no contactan con Google. Solo contactas con Google si abres un enlace de ruta o de un socio, y entonces pasas a Google Maps. Estos servicios pueden ver tu dirección IP, como en cualquier página web. No les enviamos tu ubicación.",
        ],
      },
      {
        title: "Tus derechos",
        paragraphs: [
          "Puedes pedir el acceso, la rectificación o la supresión de tus datos, oponerte a su tratamiento, pedir su limitación o portabilidad, y retirar el consentimiento en cualquier momento. Si crees que tus derechos no se han respetado, puedes presentar una reclamación ante la autoridad portuguesa de protección de datos, la Comissão Nacional de Proteção de Dados (cnpd.pt).",
        ],
      },
    ],
    contactTitle: "Contacto",
    contactEmail: (email) => `Para ejercer tus derechos, escribe a ${email}.`,
    contactForm:
      "Para ejercer tus derechos, usa el formulario «Anúnciate aquí» de la pestaña Socios e indica el asunto en el mensaje.",
  },
  language: "Idioma",
  compassShort: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  compassName: ["norte", "nordeste", "este", "sudeste", "sur", "suroeste", "oeste", "noroeste"],
  terms: {
    title: "Términos de uso",
    link: "Términos",
    back: "Volver al mapa",
    intro: "Qué es esta app, de dónde vienen sus datos y cuáles son sus límites.",
    sections: [
      {
        title: "Naturaleza indicativa",
        paragraphs: [
          "Peniche Surf & Mar ofrece indicaciones según previsiones y estimaciones locales. No garantiza la seguridad, el estado del mar, la disponibilidad del servicio ni que una playa sea adecuada para ti.",
          "Comprueba siempre la bandera, las indicaciones del socorrista y las condiciones reales en el lugar. En emergencia, llama al 112.",
        ],
      },
      {
        title: "Fuentes y estimaciones",
        paragraphs: [
          "Las olas y el viento vienen de Open-Meteo, con datos bajo licencia CC BY 4.0. El modelo concreto no está identificado en la configuración actual.",
          "Todas las playas usan el mismo punto de previsión mar adentro. La altura local y los veredictos son estimaciones por exposición, no mediciones ni normas oficiales.",
          "Las mareas son estimaciones derivadas del nivel del mar modelado, no una tabla oficial. Los enlaces de la APA son referencias oficiales externas; la calidad del agua no está integrada en la app.",
        ],
      },
      {
        title: "Uso aceptable",
        paragraphs: [
          "Usa la app para planificar tu visita, sin presentarla como garantía de seguridad ni fuente oficial. No perturbes el servicio ni uses sus datos de forma engañosa.",
        ],
      },
      {
        title: "Responsable y contacto",
        paragraphs: ["Responsable: [NOME DO RESPONSÁVEL]. Contacto: usa el email indicado abajo."],
      },
    ],
  },
  nav: {
    label: "Navegación principal",
    beaches: "Playas",
    safety: "Seguridad",
    partners: "Socios",
  },
  system: {
    notFoundTitle: "Página no encontrada",
    notFoundText: "Esta página no existe o se ha movido.",
    home: "Volver al inicio",
    errorTitle: "La página no se cargó",
    errorText: "Algo salió mal. Inténtalo de nuevo o vuelve al inicio.",
    retry: "Intentar de nuevo",
  },
  rating: {
    Ideal: "Ideal",
    Médio: "Medio",
    Difícil: "Difícil",
    Evitar: "Evitar",
    Fraco: "Pequeño",
    "Sem onda": "Sin ola para surf",
  },
  level: { Iniciante: "Principiante", Intermédio: "Intermedio", Avançado: "Avanzado" },
  bath: { good: "Bueno", caution: "Precaución", avoid: "Evitar", danger: "Peligroso" },
  reason: {
    noSurfSpot:
      "Esta playa casi no tiene olas y no es un spot de surf, aunque haya mar grande mar adentro.",
    conditionalSpot:
      "Spot ocasional y resguardado: puede funcionar en las condiciones adecuadas, pero compruébalo en el lugar antes de ir.",
    swellDirection:
      "La dirección del mar de fondo no favorece esta playa; la ola llega muy reducida.",
    belowSpotMinimum:
      "Todavía hay poco mar de fondo mar adentro para que este spot empiece a funcionar.",
    tooBig: "Mar muy grande. Solo para surfistas con experiencia.",
    aboveLevel: "Por encima de tu nivel en estas condiciones. Elige una playa más resguardada.",
    tooSmall: "Olas demasiado pequeñas para surfear.",
    strongBadWind: "Viento fuerte y de mala dirección. Mar desordenado.",
    lightWind: "Viento flojo y olas limpias.",
    favourableWind: "El viento del {wind} favorece esta playa.",
    badWind: "Viento de mala dirección para esta playa.",
    sideWind: "Viento lateral. Condiciones aceptables.",
    poorSea: "Buen viento, pero el mar no está en su punto.",
  },
  tide: { "Preia-mar": "Pleamar", "Baixa-mar": "Bajamar" },
  day: { Hoje: "Hoy", Amanhã: "Mañana" },
  home: {
    title: "Playas de Peniche",
    brandTagline: "La playa adecuada para tu nivel, ahora.",
    modeLabel: "Actividad",
    surfMode: "Surf",
    swimMode: "Baño",
    levelLabel: "Tu nivel de surf",
    chooseLevel: "Elige tu nivel.",
    sourceSafety: "Fuente y seguridad",
    legend: "Verde = favorable para la actividad elegida; no garantiza seguridad.",
    sourceNote:
      "Fuente: Open-Meteo, datos bajo CC BY 4.0. El modelo concreto no está identificado en la configuración actual. Todas las playas usan el mismo punto de previsión mar adentro; la diferencia local es una estimación por exposición, no una medición.",
    disclaimer:
      "Indicación según la previsión, no una garantía de seguridad. Comprueba la bandera, el socorrista y las condiciones en el lugar.",
    fetchedAt: (time: string) => `Previsión obtenida a las ${time} (hora de Lisboa).`,
    staleWarning: "Estos datos ya tienen algo de tiempo. Comprueba antes de ir.",
    loadingMap: "Cargando el mapa...",
    loadingForecast: "Cargando la previsión del mar...",
    mapLabel: "Mapa de las playas de Peniche",
    yourLocation: "Tu ubicación",
    slotsLabel: "Hora de la previsión",
    now: "Ahora",
    today: "Hoy",
    tomorrow: "Mañana",
    listShort: "Lista",
    dayLabel: "Día",
    forecastTomorrowAt: (clock) => `Previsión de mañana a las ${clock}`,
    retry: "Reintentar",
    currentAt: (clock) => `Condiciones actuales • ${clock}`,
    forecastAt: (clock) => `Previsión de las ${clock}`,
    waves: (height, period) => `Olas ${height} m · ${period} s`,
    wind: (direction, speed) => `Viento ${direction} ${speed} km/h`,
    noForecast: "Previsión del mar no disponible ahora",
    listView: "Ver en lista",
    mapView: "Ver en el mapa",
    sortedNear: "De la más cercana a la más lejana",
    sortedNorthSouth: "Playas de norte a sur",
    enableLocationSort: "Activa la ubicación para ordenar las playas por distancia.",
    locationDenied:
      "Ubicación bloqueada. Actívala en los ajustes del móvil para ver las distancias.",
    locationUnavailable: "No se pudo obtener tu ubicación.",
    nearMe: "Cerca de mí",
    distance: (km) => `a ${km} km de ti`,
  },
  sheet: {
    enableLocation: "Activa la ubicación para ver la distancia",
    close: "Cerrar el detalle de la playa",
    surf: "Surf",
    surfForLevel: (level: string) => `Surf para ${level}`,
    bath: "Baño / Familia",
    recommendedLevel: "Nivel recomendado",
    waveHeight: "Altura de la ola",
    period: "Periodo",
    wind: "Viento",
    swell: "Mar de fondo",
    offshoreNote: (height) =>
      `Altura mar adentro frente a Peniche. En esta playa estimamos unos ${height} m.`,
    forecastFailed: "No se pudo cargar la previsión del mar. Inténtalo más tarde.",
    habitualTitle: "Carácter habitual de esta playa",
    manualTitle: "Valoración manual",
    manualUntil: (when: string, author: string) =>
      `Válida hasta ${when} · por ${author}. No es una garantía de seguridad; confirma la bandera y el socorrista.`,
    bathReason: (local: string, period: number, status: string) =>
      `Estimación local de ${local} m, periodo de ${period} s. ${status}`,
    bathGuarded: "Hay socorrista asegurado en temporada; comprueba la bandera.",
    bathUnguarded: "No hay socorrista asegurado.",
    bathOutOfSeason: "Fuera de la temporada de baño, sin socorrista asegurado.",
    bathNotListed: "Vigilancia no confirmada en la lista oficial de la APA.",
    safetyWarning: "Aviso de seguridad",
    directions: "Abrir indicaciones en Google Maps",
    slotTitle: "Plaza exclusiva disponible",
    slotText: "¿Tienes una escuela de surf o un negocio junto a esta playa? Destácate aquí.",
    slotButton: "Quiero esta plaza",
    dataNote: "Datos meteorológicos actualizados automáticamente vía Open-Meteo",
    aerialAlt: (name: string) => `Foto aérea de ${name}`,
    aerialCreditBefore:
      "Foto aérea ilustrativa (2025) — no muestra el mar de hoy. Fuente: Direção-Geral do Território (DGT), Ortofotos 2025, ",
    aerialCreditAfter: "; recorte y redimensionamiento.",
    apaTitle: "Vigilancia y temporada de baño",
    apaGuarded: "Playa con socorrista durante la temporada de baño.",
    apaUnguarded: "Agua de baño oficial (APA), pero sin vigilancia de socorrista garantizada.",
    apaOutOfSeason: "Fuera de la temporada de baño: no hay socorrista garantizado.",
    apaNotListed:
      "No hemos encontrado esta playa en la lista oficial de aguas de baño de 2026 (APA). Comprueba en el lugar si hay vigilancia.",
    apaSeason: (from, to) => `Temporada de baño 2026: del ${from} al ${to}.`,
    apaFlag: "Comprueba siempre la bandera del día en el mástil y con el socorrista.",
    apaLinkWater: "Calidad del agua (APA)",
    apaLinkRestrictions: "Desaconsejos y prohibiciones de baño (APA)",
    apaSource: "Fuente: APA, Portaria 204-A/2026/1. Las fechas de 2027 las publicará la APA.",
  },
  safety: {
    title: "Seguridad",
    subtitle: "Lo esencial para entrar y salir del mar con seguridad.",
    emergency: "Emergencia",
    call112: "Llamar al 112 (Emergencia)",
    capitania: "Capitanía del Puerto de Peniche",
    capitaniaNote:
      "Capitanía: 262 790 330, días laborables de 09:00 a 12:30 y de 14:00 a 16:00. En caso de peligro, llama siempre primero al 112.",
    tidesTitle: "Mareas en Peniche",
    tidesFailed: "No se pudieron cargar las mareas ahora. Inténtalo más tarde.",
    tidesNote:
      "Horas estimadas a partir del nivel del mar previsto por Open-Meteo. Confirma en la tabla de mareas oficial del Instituto Hidrográfico antes de salir.",
    bottomTitle: "¿Fondo de roca o de arena?",
    rockTitle: "Fondo de roca",
    rockText:
      "La ola rompe siempre en el mismo sitio y el agua puede tener pocos centímetros con la marea baja. Usa escarpines, nunca te tires de cabeza y cae siempre de espaldas, con los brazos protegiendo la cabeza.",
    rockList: (names) => `Con roca en Peniche: ${names}.`,
    sandTitle: "Fondo de arena",
    sandText:
      "Es más seguro para aprender, pero los bancos de arena cambian de sitio y crean corrientes de resaca. Las olas huecas pueden lanzarte contra el fondo en poca agua.",
    sandList: (names) => `Con arena en Peniche: ${names}.`,
    ripSpotTitle: "Cómo identificar una corriente de resaca",
    ripIntro: "Una corriente de resaca tira desde la playa hacia mar adentro. Busca:",
    ripSigns: [
      "Una franja de agua más oscura y tranquila entre zonas donde rompen las olas.",
      "Espuma, algas o arena moviéndose hacia fuera, en dirección al mar.",
      "Agua agitada u ondulada en un canal estrecho.",
      "Un hueco en la línea de rompiente.",
    ],
    ripExitTitle: "Cómo salir de una corriente de resaca",
    ripSteps: [
      "Mantén la calma y no luches contra la corriente. No te arrastra al fondo.",
      "Agárrate a la tabla. Es lo que te mantiene a flote.",
      "Nada o rema de lado, en paralelo a la playa, hasta salir del canal.",
      "Cuando notes que la corriente afloja, vuelve a la arena con la ayuda de las olas.",
      "Si no puedes, flota, levanta un brazo y pide ayuda.",
    ],
    ripNote:
      "Si ves a alguien en apuros, no entres al agua sin medios. Llama al 112 y avisa al socorrista.",
  },
  partners: {
    title: "Socios",
    subtitle: "Negocios y servicios locales para quienes usan la app.",
    categoriesLabel: "Categorías",
    category: {
      escolas: "Escuelas de Surf",
      alojamento: "Alojamiento Local",
      restaurantes: "Restaurantes & Cafés",
      mobilidade: "Rent-a-Car & Movilidad",
      servicos: "Servicios Esenciales",
    },
    invite: "Espacio disponible para socios locales",
    inviteButton: "Anúnciate aquí",
    serviceType: { laundry: "Lavandería autoservicio", motorhome: "Área de autocaravanas" },
    openMaps: "Abrir en Google Maps",
    photoOf: "Foto de",
    advertise: "¿Tienes un negocio en Peniche? Anúnciate aquí",
  },
  feedback: {
    title: "¿Conoces esta playa? Ayuda a corregirla.",
    intro:
      "Opinión privada, sin cuenta. Nada se publica y los veredictos no cambian automáticamente.",
    surfQuestion: "¿El veredicto de surf es correcto?",
    bathQuestion: "¿El veredicto de baño es correcto?",
    yes: "Sí",
    no: "No",
    message: "¿Qué está mal? (opcional)",
    messagePlaceholder: "Ej.: aquí casi no hay olas; es mejor para bañarse.",
    contact: "Correo si podemos responder (opcional)",
    contactNote: "Solo usamos el correo para responder a esta opinión.",
    privacyLink: "Privacidad",
    send: "Enviar opinión",
    sending: "Enviando...",
    sentTitle: "Gracias. Opinión recibida.",
    sentText: "Revisaremos esta playa. No se ha publicado nada.",
    errors: {
      answer: "Responde al menos a una pregunta o escribe qué está mal.",
      email: "Indica un correo válido o deja el campo vacío.",
      failed: "No se pudo enviar. Inténtalo otra vez.",
      tooMany: "Hemos recibido muchas opiniones ahora. Inténtalo más tarde.",
    },
  },
  form: {
    title: "Anuncia tu negocio",
    description: "Deja tus datos para aparecer en la pestaña Socios.",
    name: "Tu nombre",
    business: "Nombre del negocio",
    category: "Categoría",
    categories: {
      "Escola de Surf": "Escuela de Surf",
      Alojamento: "Alojamiento",
      "Restaurante/Café": "Restaurante/Café",
      "Surf Shop": "Surf Shop",
      Outro: "Otro",
    },
    email: "Email",
    phone: "Teléfono (opcional)",
    message: "Mensaje (opcional)",
    beachPrefill: (beach) => `Playa: ${beach}`,
    errors: {
      name: "Indica tu nombre.",
      businessName: "Indica el nombre del negocio.",
      email: "Indica un email válido.",
      other: "Revisa los campos del formulario.",
      failed: "No se pudo enviar la solicitud. Inténtalo de nuevo.",
      consent: "Para enviar, acepta la política de privacidad.",
      tooMany: "Hemos recibido muchas solicitudes de este correo. Inténtalo más tarde.",
    },
    sending: "Enviando...",
    send: "Enviar solicitud",
    sentTitle: "Solicitud enviada",
    sentText: "Hemos recibido tu solicitud con los datos de tu negocio.",
    close: "Cerrar",
    consentText: "Acepto que mis datos se usen para responder a esta solicitud, según la",
    consentLink: "política de privacidad",
  },
};

export const MESSAGES: Record<Lang, Messages> = { pt, en, fr, es };
