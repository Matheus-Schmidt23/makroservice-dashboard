/* Dados centrais do dashboard Makro Service. Edite apenas o objeto abaixo.
   - Período analisado: info.from a info.to (sales.js e library.js são filtrados por ele)
   - info.salesTo: último mês FECHADO da planilha comercial; meses depois dele aparecem como parciais (info.salesPartial) e ficam fora dos totais e médias
   - info.leadsTo: último mês com os LEADS completos (pode ir além de salesTo)
   - Vendas/leads: data/sales.js (gerado da planilha de acompanhamento comercial)
   - Biblioteca de conteúdos: data/library.js (gerado dos planos mensais)
   - Mídia paga: "media", extraído dos relatórios mensais de tráfego pago (Relatórios/Mensais 2025 e 2026).
     meta.conv = conversas por mensagem iniciadas · google.conv = conversões · google.lostBudget = % de impressões perdidas por orçamento (Pesquisa) */
window.DASHBOARD = {
  "info": {
    "client": "Makro Service",
    "agency": "J9 Marketing",
    "updated": "2026-12-16",
    "from": "2026-01",
    "to": "2026-11",
    "salesTo": "2026-10",
    "leadsTo": "2026-11",
    "salesPartial": "parcial até 13/11",
    "periodLabel": "Janeiro a novembro de 2026",
    "salesNote": "Leads, orçamentos e vendas da planilha de acompanhamento comercial (aba Base Total), agrupados pelo mês do primeiro contato. Venda = “Fechou? = Sim” com valor fechado informado. As vendas incluem todos os canais de entrada, não só a mídia paga.",
    "mediaNote": "Mídia paga somada dos 11 relatórios mensais de tráfego pago (jan a nov/26). Resultado = conversões do Google Ads + conversas por mensagem iniciadas no Meta Ads.",
    "channelNote": "O canal de entrada segue a classificação registrada em cada mês do acompanhamento comercial. A partir de out/26, os leads passam a ser separados também por Instagram, Indicação, Google e Site próprio.",
    "contentNote": "Os números desta página referem-se ao planejamento editorial de cada mês, conforme os planos mensais de conteúdo de jan a nov/26. Não entram na contagem stories, episódios do YouTube, posts reprovados ou reservados para outro mês, nem espaços ainda sem legenda (“Lorem ipsum”).",
    "closing": "Painel de Marketing 2026 da Makro Service: resultados comerciais, mídia paga (Meta Ads e Google Ads) e planejamento editorial, de janeiro a novembro de 2026."
  },

  "media": {
    "2025-08": { "report": "Relatórios/Mensais 2025/[Makro] Relatório de Tráfego Pago - Mês 8 de 2025.pdf", "google":{"imp":143204,"clicks":6201,"cost":2312.5,"conv":637.24,"lostBudget":59.64},"meta":{"imp":20180,"reach":8977,"clicks":306,"spend":488.37,"conv":83,"engage":248,"video":19}  },
    "2025-09": { "report": "Relatórios/Mensais 2025/[Makro] Relatório de Tráfego Pago - Mês 9 de 2025.pdf", "google":{"imp":124965,"clicks":6560,"cost":2155,"conv":626.26,"lostBudget":65.53},"meta":{"imp":40630,"reach":25212,"clicks":511,"spend":600.49,"conv":79,"engage":444,"video":13}  },
    "2025-10": { "report": "Relatórios/Mensais 2025/[Makro] Relatório de Tráfego Pago - Mês 10 de 2025.pdf", "google":{"imp":129987,"clicks":5465,"cost":1972.54,"conv":617.77,"lostBudget":62.21},"meta":{"imp":24379,"reach":8822,"clicks":317,"spend":596.39,"conv":73,"engage":267,"video":18}  },
    "2025-11": { "report": "Relatórios/Mensais 2025/[Makro] Relatório de Tráfego Pago - Mês 11 de 2025.pdf", "google":{"imp":20172,"clicks":1101,"cost":1758.96,"conv":356.96,"lostBudget":51.59},"meta":{"imp":22899,"reach":9767,"clicks":350,"spend":569.21,"conv":103,"engage":280,"video":11}  },
    "2025-12": { "report": "Relatórios/Mensais 2025/[Makro] Relatório de Tráfego Pago - Mês 12 de 2025.pdf", "google":{"imp":6180,"clicks":637,"cost":1540.22,"conv":269,"lostBudget":61.34},"meta":{"imp":40277,"reach":16405,"clicks":656,"spend":924.65,"conv":157,"engage":522,"video":23}  },
    "2026-01": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 1 de 2026.pdf", "google":{"imp":7458,"clicks":602,"cost":1519.73,"conv":348,"lostBudget":54.35},"meta":{"imp":37476,"reach":15180,"clicks":747,"spend":920.47,"conv":206,"engage":630,"video":43}  },
    "2026-02": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 2 de 2026.pdf", "google":{"imp":6512,"clicks":581,"cost":1502.67,"conv":285,"lostBudget":63.63},"meta":{"imp":43166,"reach":21290,"clicks":730,"spend":955.05,"conv":187,"engage":598,"video":22}  },
    "2026-03": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 3 de 2026.pdf", "google":{"imp":7034,"clicks":655,"cost":1505.29,"conv":303,"lostBudget":59.74},"meta":{"imp":47187,"reach":20352,"clicks":716,"spend":985.68,"conv":191,"engage":573,"video":6}  },
    "2026-04": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 4 de 2026.pdf", "google":{"imp":6533,"clicks":578,"cost":1481.6,"conv":234,"lostBudget":49.22},"meta":{"imp":44605,"reach":20193,"clicks":940,"spend":914.14,"conv":135,"engage":765,"video":19}  },
    "2026-05": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 5 de 2026.pdf", "google":{"imp":5985,"clicks":505,"cost":1515.38,"conv":255,"lostBudget":49.67},"meta":{"imp":94601,"reach":51414,"clicks":1958,"spend":1132.21,"conv":180,"engage":11007,"video":9234}  },
    "2026-06": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 6 de 2026.pdf", "google":{"imp":5236,"clicks":534,"cost":1491.74,"conv":283,"lostBudget":51.53},"meta":{"imp":105406,"reach":56868,"clicks":1280,"spend":1285.9,"conv":185,"engage":24872,"video":23887}  },
    "2026-07": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 7 de 2026.pdf", "google":{"imp":5691,"clicks":545,"cost":1414.73,"conv":350,"lostBudget":62.15},"meta":{"imp":109732,"reach":66779,"clicks":1536,"spend":1308.88,"conv":192,"engage":23163,"video":21650}  },
    "2026-08": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 8 de 2026.pdf", "google":{"imp":9381,"clicks":611,"cost":1729.16,"conv":380.13,"lostBudget":73.7},"meta":{"imp":80979,"reach":53443,"clicks":874,"spend":920.8,"conv":105,"engage":18595,"video":17779}  },
    "2026-09": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 9 de 2026.pdf", "google":{"imp":8524,"clicks":409,"cost":1528.47,"conv":212,"lostBudget":76.9},"meta":{"imp":67437,"reach":40666,"clicks":1986,"spend":1044.52,"conv":153,"engage":15958,"video":14015}  },
    "2026-10": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 10 de 2026.pdf", "google":{"imp":6513,"clicks":372,"cost":1487.74,"conv":246,"lostBudget":75.57},"meta":{"imp":174934,"reach":103329,"clicks":3700,"spend":1290.06,"conv":183,"engage":45204,"video":42069}  },
    "2026-11": { "report": "Relatórios/Mensais 2026/[Makro] Relatório de Tráfego Pago - Mês 11 de 2026.pdf", "google":{"imp":8754,"clicks":393,"cost":1482.44,"conv":222,"lostBudget":70.41},"meta":{"imp":137335,"reach":79436,"clicks":3031,"spend":1392.39,"conv":345,"engage":31118,"video":28920}  }
  },

  /* Relatórios consolidados: totais conferidos com a soma dos mensais + campanhas e anúncios do período */
  "consolidated": [
    { "label": "Consolidado 2026", "short": "2026", "from": "2026-01", "to": "2026-11", "periodo": "01/01 a 30/11/2026", "fileLabel": "2026 (jan–out)",
      "fileNote": "O documento consolidado original cobre janeiro a outubro; novembro vem do relatório mensal.",
      "file": "Relatórios/Consolidados/[Makro] Relatório de Tráfego Pago - 01-01 a 31-10 de 2026.pdf",
      "intro": "Onze meses com o Google concentrado na campanha de produtos e o Meta escalando a Campanha de Leads J9, que fechou novembro com o recorde de conversas do ano.",
      "metaCampaigns": [
        { "nome": "[Eletricistas][Goiás] Campanha de Leads J9", "imp": 429852, "spend": 9661.07, "conv": 1988 },
        { "nome": "[Awareness] Feed Makro Service", "imp": 336813, "spend": 1410.22, "conv": 6 },
        { "nome": "[Eletricista][Goiás][Dia do Eletricista 5ª Edição] Sympla", "imp": 75258, "reach": 45070, "spend": 357.88, "conv": 28 },
        { "nome": "[Eletricista][Goiás][Clube do Eletricista]", "imp": 73177, "spend": 286.23, "conv": 1 },
        { "nome": "[Leads WhatsApp] Campanha Engenheiros/Construtoras", "imp": 5463, "spend": 161.97, "conv": 25 },
        { "nome": "[Eletricista][Goiás][Dia do Eletricista] 02/09", "imp": 11677, "reach": 7405, "spend": 118.50, "conv": 3 },
        { "nome": "[Eletricistas][Goiás] MakroWeek", "imp": 7223, "reach": 3659, "spend": 89.54, "conv": 3 }
      ],
      "googleCampaigns": [
        { "nome": "[LP's] [Grupo M. Produtos] [Goiás / Goiânia 300km]", "imp": 77051, "clicks": 5758, "cost": 16546.87, "conv": 3118.13 },
        { "nome": "Painéis elétricos", "imp": 570, "clicks": 27, "cost": 112.10, "conv": 0 }
      ],
      "destaques": [
        { "big": "1.988", "t": "conversas na Campanha de Leads J9", "p": "96% das 2.062 conversas do Meta em 2026, a R$ 4,86 cada" },
        { "big": "345", "t": "conversas em novembro, recorde do ano", "p": "290 delas no anúncio “Vai iniciar uma nova instalação?”, a R$ 2,69" },
        { "big": "1.590", "t": "conversas do anúncio “CNPJ e atacado”", "p": "De janeiro a outubro, a R$ 4,43 e R$ 5,22 por conversa" },
        { "big": "3.118", "t": "conversões no Google Ads", "p": "Campanha de produtos (Grupo M.) · R$ 5,31 por conversão · CTR de 7,47%" }
      ] },
    { "label": "Consolidado 2025", "short": "2025", "from": "2025-08", "to": "2025-12", "periodo": "01/08 a 31/12/2025",
      "file": "Relatórios/Consolidados/[Makro] Relatório de Tráfego Pago - 01-08 a 31-12 de 2025.pdf",
      "intro": "Cinco meses com o Google em três campanhas de landing page (remarketing, concorrentes e produtos) e o Meta começando a Campanha de Leads J9.",
      "metaCampaigns": [
        { "nome": "[Eletricistas][Goiás] Campanha de Leads J9", "imp": 112013, "reach": 36352, "spend": 2680.01, "conv": 445 },
        { "nome": "Promoção WEG e SIEMENS", "imp": 36699, "reach": 22597, "spend": 499.10, "conv": 50 }
      ],
      "googleCampaigns": [
        { "nome": "[LP's] [Grupo M. Produtos] [Goiânia 300km]", "imp": 36226, "clicks": 2610, "cost": 5879.64, "conv": 1158 },
        { "nome": "[LP's] [Rmkt Site] [Concorrentes] [Gyn-80km]", "imp": 205484, "clicks": 7838, "cost": 1881.71, "conv": 841.23 },
        { "nome": "[LP's] [Rmkt Site | E-mails] [Goiás]", "imp": 182798, "clicks": 9516, "cost": 1977.87, "conv": 508 }
      ],
      "destaques": [
        { "big": "2.507", "t": "conversões no Google Ads", "p": "R$ 3,88 por conversão · 19.964 cliques" },
        { "big": "445", "t": "conversas na Campanha de Leads J9", "p": "90% das 495 conversas do Meta, a R$ 6,02 cada" },
        { "big": "1.158", "t": "conversões na campanha de produtos", "p": "[Grupo M. Produtos] · base da estrutura de 2026" },
        { "big": "50", "t": "conversas na Promoção WEG e SIEMENS", "p": "R$ 9,98 por conversa" }
      ] }
  ],

  "plans": {
    "2025-02": "Planos de conteúdo 2025 e 2026/Enxoval Janeiro - Makro Service.pdf",
    "2025-03": "Planos de conteúdo 2025 e 2026/Enxoval Março - Makro Service.pdf",
    "2025-04": "Planos de conteúdo 2025 e 2026/[Makro Service] Enxoval de Abril.pdf",
    "2025-05": "Planos de conteúdo 2025 e 2026/[Makro Service] Enxoval de Maio.pdf",
    "2025-06": "Planos de conteúdo 2025 e 2026/[Makro Service] Conteúdos de Junho.pdf",
    "2025-07": "Planos de conteúdo 2025 e 2026/[Makro Service] Conteúdos de Julho.pdf",
    "2025-08": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Agosto 2025.pdf",
    "2025-09": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Setembro 2025.pdf",
    "2025-10": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Outubro 2025.pdf",
    "2025-11": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Novembro 2025.pptx.pdf",
    "2025-12": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Dezembro 2025.pdf",
    "2026-01": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos -Janeiro 2026.pptx.pdf",
    "2026-02": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Fevereiro 2026.pptx.pdf",
    "2026-03": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Março 2026.pptx.pdf",
    "2026-04": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Abril 2026.pptx.pdf",
    "2026-05": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Maio 2026.pptx.pdf",
    "2026-06": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Junho.pptx.pdf",
    "2026-07": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Julho.pptx.pdf",
    "2026-08": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Agosto.pptx.pdf",
    "2026-09": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Setembro.pptx.pdf",
    "2026-10": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Outubro.pptx.pdf",
    "2026-11": "Planos de conteúdo 2025 e 2026/[Makro Service] Plano de Conteúdos - Novembro.pptx.pdf"
  },

  "themes": [
    { "l": "Dia do Eletricista", "k": ["dia do eletricista"] },
    { "l": "Makrocast / entrevistas", "k": ["makrocast", "makro cast", "entrevista", "bate-papo", "podcast"] },
    { "l": "Clube e Radar do Eletricista", "k": ["clube do eletricista", "radar"] },
    { "l": "Tradição desde 1982", "k": ["1982", "décadas", "40 anos", "44 anos", "tradição"] },
    { "l": "Marcas e parceiros", "k": ["parceir", "marca", "wago", "biolucci", "legrand", "soprano", "tramontina"] },
    { "l": "Atacado, CNPJ e indústria", "k": ["atacado", "cnpj", "indústri", "industrial"] },
    { "l": "Iluminação", "k": ["iluminação", "luminária", "led"] },
    { "l": "Painéis e quadros elétricos", "k": ["painé", "painel", "quadro"] },
    { "l": "Estoque e entrega", "k": ["estoque", "entrega", "pronta entrega"] }
  ],

  /* Página 04 · Recomendação */
  "recommendation": {
    "intro": "Diagnóstico e próximos passos a partir dos relatórios de mídia paga, do acompanhamento comercial e dos planos de conteúdo de janeiro a novembro de 2026.",
    "acoes": [
      { "t": "Ampliar a verba de Pesquisa no Google", "p": "Em 2026, de 49% a 77% das impressões de Pesquisa foram perdidas por orçamento, com investimento estável em cerca de R$ 1,5 mil/mês. Mais verba coloca o anúncio nas buscas que hoje ficam sem resposta.", "tag": "Google Ads" },
      { "t": "Refinar palavras-chave e termos", "p": "Concentrar a verba nos termos que mais geram conversões, negativar buscas sem relação com materiais elétricos e ajustar os lances por horário e região.", "tag": "Google Ads" },
      { "t": "Multiplicar os anúncios campeões", "p": "“Vai iniciar uma nova instalação?” trouxe 290 conversas em novembro, a R$ 2,69 cada, e “CNPJ e atacado” somou 1.590 até outubro. Novas versões dos dois mantêm o custo baixo e reduzem a dependência de uma só peça.", "tag": "Meta Ads" },
      { "t": "Separar verba de alcance e de conversas", "p": "Awareness, Clube e Dia do Eletricista entregam alcance e inscrições; com orçamento próprio, a Campanha de Leads J9 (96% das conversas) segue com verba garantida.", "tag": "Meta Ads" },
      { "t": "Ativar remarketing nos dois canais", "p": "Voltar a impactar quem visitou o site ou já iniciou conversa, com ofertas e produtos em destaque, para converter mais com o mesmo investimento.", "tag": "Google + Meta" }
    ]
  }
};
