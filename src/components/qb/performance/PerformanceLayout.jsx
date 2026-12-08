import { PageHeader } from '@/components/qb/navigation/PageHeader';
import { Tabs } from '@/components/qb/navigation/Tabs';
import { Panel } from '@/components/qb/core/Panel';
import { Icon } from '@/components/qb/core/Icon';
const METHOD = [
  ['target', 'Taxa de acertos', 'acertos ÷ (acertos + erros). Itens em branco não entram no denominador. Sempre exibida com as respostas válidas que a sustentam.'],
  ['circle-dashed', 'Itens em branco', 'Contados no volume (itens julgados) e mostrados à parte. Valem 0 na nota líquida.'],
  ['scale', 'Nota líquida', 'Regra configurável. Padrão CEBRASPE de exemplo: +1 por acerto, −1 por erro, 0 por branco. A regra aparece junto ao número.'],
  ['scroll-text', 'Cobertura do edital', 'tópicos com status diferente de "Não iniciado" ÷ total de tópicos previstos. Não usa acertos.'],
  ['book-open', 'Status de estudo', 'Não iniciado · Em estudo · Revisando · Dominado. Informação de progresso, independente da faixa de acertos do mapa de calor.'],
  ['grid-3x3', 'Faixas do mapa de calor', '< 60% · 60–74% · 75–84% · 85–89% · ≥ 90% · sem respostas. Calculadas pela taxa de acertos do tópico.'],
  ['circle-help', 'Calibração da confiança', 'Acertos nas respostas com confiança 3 (certeza) ÷ respostas válidas com essa confiança. Usa o acerto registrado na tentativa e mostra a amostra junto ao percentual.'],
  ['list-checks', 'Erro por nível de dificuldade', 'Acerto = acertos ÷ válidas em cada nível do item (fácil, médio, difícil). Metas: fácil 90%, médio 75%, difícil 60%. Índice de erro ponderado = (3·erros fáceis + 2·médios + 1·difíceis) ÷ (3·válidas fáceis + 2·médias + 1·difíceis): errar uma fácil pesa mais. Itens sem nível ficam fora.'],
  ['split', 'Limites das comparações', 'Treino, revisão e simulado são séries separadas. Amostras com menos de 10 (gráficos) ou 20 (tabelas) respostas são sinalizadas. Indicadores de estudo não são diagnósticos.'],
];

export default function PerformanceLayout({ tab, setTab, children }) {
  return (
    <div className="qb-performance" style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
      <PageHeader emblema="chart-column" overline="Análise do estudo" title="Desempenho" description={tab === 'revisao' ? 'Resultados da fila automática, separados do restante do treino.' : tab === 'metodo' ? 'Fórmulas e regras de cálculo de cada indicador.' : 'Respostas de treino registradas no período analisado.'}
        actions={<Tabs label="Análises" value={tab} onChange={setTab} items={[{ id: 'diaria', label: 'Análise diária', icon: 'calendar' }, { id: 'historica', label: 'Análise histórica', icon: 'activity' }, { id: 'revisao', label: 'Revisão Espaçada', icon: 'repeat' }, { id: 'navegador', label: 'Navegador', icon: 'compass' }, { id: 'metodo', label: 'Método', icon: 'scale' }]} />} />
      
      {children}
      {tab === 'metodo' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 12 }}>
          {METHOD.map(([i, t, d]) => <Panel key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><span style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(208,179,134,.55)', color: 'var(--qb-gold)' }}><Icon name={i} size={18} /></span><span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ font: '600 15px/1.3 var(--font-body)', color: 'var(--text-primary)' }}>{t}</span><span style={{ font: '400 14px/1.55 var(--font-body)', color: 'var(--text-secondary)' }}>{d}</span></span></Panel>)}
        </div>
      )}
    </div>
  );
}

