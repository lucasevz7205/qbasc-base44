import { lg37Bench } from '@/lib/nexo/anatomy/lg37-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-lg37-practice.css';

// Prática visual do LG 3.7 · Linguística. A bancada própria do kit recebe o mesmo modelo da correção.
// A folha nexo-lg37-practice.css repete a regra da figura condensada (44% da altura em tela larga).
export default function NexoLg37Practice({ practice, reference }) {
  return <div className="lg37-practice">
    <NexoKitPractice practice={practice} reference={reference} etiqueta="LG 3.7 · Linguística" bench={lg37Bench} />
  </div>;
}
