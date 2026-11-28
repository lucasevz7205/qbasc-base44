# Revisão do mapa da-10-1 (Contratação direta, Lei 14.133/2021, arts. 72 a 76)

**Veredito geral: APROVADO (com 4 ajustes pontuais)**

Os 55 nós foram conferidos contra a Aula 08 (pp. 3 a 76) e contra o texto da Lei. Nenhum número, prazo, valor, requisito ou exceção legal está errado. Os 55 nós estão presentes (8 ramos e 47 filhos), e todas as citações (`cit`) existem na aula. Todos os incisos do art. 75 (I a XVIII, com as alíneas a a m do IV) e do art. 76 (I e II, §§ 1º, 2º e 6º) têm nó. O mesmo vale para os arts. 72, 73 e 74 (I a V, §§ 1º a 5º).

Ressalva sobre a fonte: o arquivo `lei_72_76.md` está truncado em art. 76, § 5º, II. Por isso o § 6º (doação com encargo) só foi conferido pela aula (p. 75), que descreve a regra sem citar o parágrafo.

## Problemas

1. **da101cd-r3.2** (e): a frase "parcelar, quando viável e vantajoso, é desejável" não está na aula (pp. 33-34) nem no art. 75, § 1º. A aula só trata do fracionamento para fugir da licitação.
   Correção: trocar "Fracionar a despesa para fugir da licitação é vedado; parcelar, quando viável e vantajoso, é desejável." por "Fracionar a despesa em várias dispensas para fugir da licitação não funciona, porque o somatório anual passa do limite."

2. **da101cd-r7.4** (src): o nó junta o § 2º (reversão, aula p. 72) e a doação com encargo (aula p. 75), mas cita só a p. 72.
   Correção: `"src": "Aula 08, pp. 72 e 75"`.

3. **da101cd-r5.7** (trap): o trecho "ou dispensar o sigilo na investigação" não descreve erro real. O sigilo é requisito da alínea l: "quando houver necessidade justificada de manutenção de sigilo".
   Correção: `"trap": "Dizer que só o Ministério da Saúde pode comprar os medicamentos (ele só define as doenças raras), ou esquecer que a alínea l exige necessidade justificada de sigilo da investigação."`

4. **da101cd-r4.4** (e): falta o resumo do professor sobre o alcance da tese (aula p. 42, itens i e ii). Como está, o nó r4.2 diz que a Lei veda a prorrogação, o r4.4 não esclarece isso, e a questão da p. 44 (gabarito errado, "prorrogáveis por igual período") fica sem apoio.
   Correção: acrescentar ao fim de e: "Segundo o resumo da aula, o contrato pode ser prorrogado desde que a vigência total não passe de um ano. A literalidade do art. 75, VIII veda a prorrogação, e a prova pode cobrar a letra da Lei ou o entendimento do STF (p. 42)."

Observação sem correção obrigatória: em **da101cd-r4.5** a `cit` ("Ministro de Estado da Defesa") vem do comentário da questão da p. 46. O texto da p. 45 diz "de Defesa". O `src` p. 45 é válido.

## Lacunas

1. **Inabilitação de todos os licitantes** (aula p. 38, em 75, III). A aula avisa que a fracassada por inabilitação não consta literalmente do inciso III e que o tema não está esclarecido. O nó r4.1 define fracassada como "desclassificados ou inabilitados" sem esse aviso. Sugestão: acrescentar a ressalva em r4.1 (e ou trap).
2. **Valores atualizados da tabela da p. 5**: R$ 10.478,74 (limite do § 7º) e R$ 392.952,63 (limite de P&D em engenharia, 75, IV, c). Os nós r3.3 e r5.2 citam só o valor da Lei, e o r3.5 traz apenas os valores do art. 75, I e II. Sugestão: incluir os dois valores na `e` do r3.5.
3. **Serviço técnico sem notória especialização, regras de julgamento** (p. 21): melhor técnica é possível, mas não preferencial. O art. 37, § 2º exige melhor técnica ou técnica e preço com ponderação de 70% para a técnica. Sugestão: uma linha no r2.5.
4. **Direito de preferência do ocupante na venda de imóvel** (p. 66, art. 77). É assunto da seção de alienação (8.2) da aula, sem nó. Sugestão: acrescentar ao r7.1.
5. **Art. 76 só alcança administração direta, autarquias e fundações** (p. 64); a alienação das empresas estatais segue a Lei 13.303/2016. Sugestão: uma frase no r7.1.
6. **Art. 75, § 5º** (Lei): a dispensa do inciso IV, c, para obras e serviços de engenharia segue procedimentos especiais em regulamentação. Sugestão: acrescentar ao r5.2 (prioridade baixa, assunto ausente da aula).
7. As páginas 28, 29, 61 e 76 saíram vazias na extração de texto (provavelmente imagens, como esquemas e mapas). Não dá para afirmar que não trazem conteúdo sem nó; vale conferir no PDF.

## Hierarquia e títulos
Sem erro. Os ramos seguem a classificação didática da aula (valor, situação, objeto, pessoa, alienação e confusões). Os `n` e `t` batem com o conteúdo e com os dispositivos citados. O ramo r8 é transversal, mas coerente. O inciso XVI (r6.6) fica no ramo "pessoa" e a aula o apresenta na p. 54, antes do bloco "pessoa", o que é aceitável porque a própria aula diz que é caso misto de objeto e pessoa.
