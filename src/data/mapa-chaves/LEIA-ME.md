# Marcação de prime e palavras-chave dos mapas (estado em 10/12/2026)

Cada arquivo `<id>.json` aqui é a marcação de um mapa: `{topico, versao, nos: {"<caminho>": {t, prime, chaves[]}}}`.
O caminho segue o mapa central do kit (`0`, `0.0`, `0.0.1`...). Prime e chaves são trechos exatos da síntese do nó.
Para ligar um arquivo novo: importar em `src/lib/map-keywords.js`, pôr na lista OVERLAYS, e acrescentar o tópico em `tests/map-keywords.test.mjs` (registro do edital e lista do laço).

## Já marcados (só prévia até ordem de publicar)
CP 10, DA 8.3, DA 10.1, LG 4 a 13 (com subtópicos), CP 6, CP 5, LG 3.3, LG 3.8, CP 1, LG 3.4, RF 1.3, RF 1.4, DA 8.1, CP 3, PL 2.1, CP 4, CP 9, DA 8.2, LG 3.6, RF 1.5, RF 1.6, TI 5.2, TI 5.3, CP 11, RF 4.1, RF 4.2, RF 4.3, DA 2.1, DA 2.2, RF 1.2 (RF 1.2 pelo arquivo `rf-1-2.kit.json`, com os 25 nós do kit; o `rf-1-2.json` atende ao mapa salvo no Controle).
- DC 2b (10/12, prévia): 33 nós, prime e chaves sem aprofundamento (`dc-2b.json`).

- LP 2 (11/12, branch de revisão): PRIME e chaves em 35 caminhos com síntese.

- DC 1 (11/12, branch de revisão): PRIME e chaves nos trechos de rigidez e estrutura conferidos na CF. As demais seções continuam pendentes.

## Faltam (26 kits centrais)
Ordem: seguir a coleção `planejamento` do app, do dia mais próximo ao mais distante (não a planilha).
cp-0, cp-2, cp-7, cp-8, da-1-1, dc-3, dc-4, dc-6, jur-2, lg-2, lg-3-1, lg-3-2, lg-3-5, lg-3-7, li-1, lp-1 (194 nós), pl-1, pl-3-1, rf-1, rf-1-1, rf-1-7, rf-3, ti-1-1, ti-1-3, ti-1-4, ti-6.

## Mapas que não estão nos kits centrais
- Mapas importados do banco (ClaudeDocument, coleção `revisao`, kind `markdown-map`), como PL 1.2: `importResult` em `src/lib/map-import.js` não chama `mapKeywords`, então uma marcação aqui não aparece neles. Precisa de mudança de código antes de marcar.
- Mapas do banco com campo `mapa` usam o mesmo caminho dos kits e já funcionam com estes arquivos.
- Sem mapa nenhum encontrado em 14–17/12: TI 8.3, TI 2, DA 2.2, DA 3.1–3.3, DA 5.2, TI 4, LP 6.3, DA 10.2, DA 4.3, DA 4.4, DA 9.2, TI 4.1, TI 5, RF 2.1, RF 2.2, RF 2.5, LI 2, LI 3, DA 6.1–6.3, DA 9.3, DA 9.4, DA 10.4, PL 1.1. RF 4 também não tem mapa.

## Aprofundamento das chaves (regra de 10/12/2026)
Cada chave pode ser texto simples ou `{"texto": "…", "aprofundamento": "…"}`. O `texto` continua sendo trecho exato da síntese; só o `aprofundamento` é texto novo.
- 2 a 4 frases: o que é, por que importa para a prova e a pegadinha mais provável da banca, quando houver base.
- Fonte: síntese, cartões, itens e fontes do nó, e o material local (Legislativo Facilitado, Estratégia). Número, data, lei, artigo ou julgado só com trecho que o sustente. Sem códigos internos (F1, V2, vacina) nem frases do tipo "cai muito".
- Sem fonte: a chave fica como texto simples e entra na lista de pendentes abaixo.
- Nó do 4º nível em diante (`0.a.b.c…`): só rótulo, sem aprofundamento.
- O teste `tests/map-keywords.test.mjs` confere formato, número de frases e nível.
- Na tela, tocar na chave (no resumo ou no mapa) mostra abaixo dela o aprofundamento (se houver) e a explicação do Arquiteto (contas com Arquiteto; guardada no aparelho). "Tirar do mapa" fica só no painel Editar rótulos. Chave escondida na evocação ou resumo bloqueado não mostram o aprofundamento.

### Feitos
- CP 11: 98 chaves com aprofundamento; 2 pendentes; 28 chaves em nós do 4º nível ficaram só como rótulo.
- RF 4.3: 95 chaves com aprofundamento; 5 pendentes.
- RF 4.2: 137 chaves com aprofundamento; 8 pendentes.
- DA 2.2: 97 chaves com aprofundamento; 6 pendentes.
- DA 2.1: 208 chaves com aprofundamento; 3 pendentes.
- RF 4.1: 121 chaves com aprofundamento; 2 pendentes.

### Pendentes (fonte insuficiente ou divergente)
- CP 11 · 0.4.2 "período de dois anos": a fonte não diz nada além da síntese.
- CP 11 · 0.4.3 "dois terços": idem.
- RF 4.3 · 0.2 "edição de 2022": a fonte só diz qual edição das ISO/IEC 27001 e 27002 foi adotada, não o que mudou.
- RF 4.3 · 0.4 "NIST AI Risk Management Framework": a fonte só cita o referencial.
- RF 4.3 · 0.5.2 "secreta (15)" e "ultrassecreta (25)": a fonte só traz o prazo, que já está na síntese.
- RF 4.3 · 0.4.1 "Vazamento por ferramenta externa": a Etapa 24 diz que a Portaria DG nº 227/2025 (art. 19) veda dados com restrição de acesso em nuvem pública; a Estratégia fala de portaria de dez/2025 que proíbe enviar dados pessoais a ferramentas de IA em nuvem pública sem autorização. Texto retirado até conferir a portaria.
- RF 4.2 · 0.2.3 "Copyright Office": a fonte tem uma frase só, já usada em "autoria humana para o registro".
- RF 4.2 · 0.4.1 "boa-fé e finalidade legítima": a fonte só nomeia o princípio.
- RF 4.2 · 0.4.3 "precisão e confiabilidade", "segurança e privacidade" e "atualização contínua": só aparecem na lista dos seis critérios do Manual de Comunicação.
- RF 4.2 · 0.6.1 "Princípios da OCDE para a IA", "Estratégia Brasileira de Inteligência Artificial" e "Resolução CNJ nº 615/2025": só citados como referência.
- DA 2.2 · 0.2.1 "publicação em meio oficial", 0.4.0 "responsabilidade pessoal", 0.6.0 "órgão consultivo", 0.6.2 "de quem se omitiu": nada além do que outra chave ou a síntese já dizem.
- DA 2.2 · 0.4.1 "complexidade da matéria": a fonte não diz em que análise a complexidade entra (Decreto 9.830, § 4º).
- DA 2.2 · 0.6.1 "não sair no prazo": a fonte só diz que o parecer não saiu no prazo.
- DA 2.1 · 0.2.3 "zona de certeza positiva": a fonte só diz que as zonas de certeza existem, o que a síntese já traz.
- DA 2.1 · 0.3.0 "único atributo universal": o Legislativo Facilitado diz que só a presunção de legitimidade está em todos os atos; a Estratégia inclui a tipicidade. Divergência a resolver.
- DA 2.1 · 0.6.1 "ato posterior, de competência diferente": a exigência de competência diferente aparece numa aula só.
- RF 4.1 · 0.1.2 "o livre acesso": a fonte só diz que é um dos princípios fora do quadro do capítulo.
- RF 4.1 · 0.5.0 "confirmar a existência de tratamento": a fonte só lista o direito no art. 18.
- RF 4.3 · 0.5.3 "três dias úteis": preenchida em 10/12 com a fonte do RF 4.1 (Etapa 22): a LGPD fala em prazo razoável e a Resolução CD/ANPD nº 15/2024 fixou os três dias úteis. Aprovado pelo Lucas.

## LP 5.5 e 5.6: mapa montado dos itens (10/12/2026)
No banco, o mapa de LP 5.5 e 5.6 é só o modelo vazio do Ambiente de Estudo. O app monta o mapa a partir dos itens
da revisão (src/lib/map-from-itens.js, padrão de LP 6.3): grupo = ramo (0.i), item = nó (0.i.j), síntese = regra.
Marcas em lp-5-5.json e lp-5-6.json, conferidas contra o texto do banco. O banco não foi alterado.
LP 5.1, 5.2, 5.3 e LP 3 também têm só o modelo vazio, mas não têm itens: precisam de kit antes de ganhar mapa.
