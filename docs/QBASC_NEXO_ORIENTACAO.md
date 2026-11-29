# Como o mapa vira treino no NEXO

**Onde abrir:** O Arquiteto → Laboratório Visual → escolha uma atividade → **Como o mapa vira treino**. O guia abre somente quando solicitado. Fechar o guia não muda a seleção nem a tentativa.

**O que o diagrama responde:** onde o Tópico do exercício está no mapa e de onde vêm as peças de uma montagem. A seta aponta do nível pai para o nível filho, não para a resposta.

```mermaid
flowchart LR
    N[Núcleo] --> T[Tópico: 2º nível]
    T --> R[Ramo]
    R --> S[Sub-ramo, quando existe]
```

**Descrição textual:** Núcleo é o tema central; Tópico é o filho direto do Núcleo. Ramos desenvolvem o Tópico, e Sub-ramos detalham um Ramo quando existem. Nos exercícios de montagem, Ramos e Sub-ramos fornecem as peças, mas o estudante decide o encaixe.

## Decisões de interface

- **Unslop:** a orientação deixou de disputar espaço com um parágrafo no cabeçalho; a explicação do registro aparece junto à transferência. O enunciado e a montagem têm prioridade quando o guia está fechado.
- **UI/UX Pro Max:** sumário nativo com alvo de 44 px, foco visível e abertura por Enter, Espaço ou toque. A estrutura empilha em espaço estreito e ocupa quatro colunas somente quando cabe. Estados sem modelo e controles de retorno/transferência continuam no fluxo.
- **Diagram Design:** as setas têm direção, o Tópico recebe destaque e a lista expõe os quatro níveis como texto. O guia não usa texto de fonte, IDs de peças, encaixes nem resultados. Núcleo e Tópico recebem rótulos reais somente para um mapa efetivo inequívoco e um filho direto com vínculo validado. Caso contrário, o título é “Guia geral da hierarquia”.

**Verificação local:** `scripts/nexo/account-pilot-browser.mjs --orientation` roda a partir de `/tutor` com uma conta fictícia e bloqueia gravações de estudo. Compara 360, 390 e 1360 px; 680 px simula a largura útil de uma janela de 1360 px a 200%.
