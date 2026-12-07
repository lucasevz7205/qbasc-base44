import { lg38Bench } from '@/lib/nexo/anatomy/lg38-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-lg62-practice.css';

// Prática visual do LG 6.2 · Linguística. A folha do parágrafo recebe o mesmo modelo da correção.
export default function NexoLg62Practice({ practice, reference }) {
  return <div className="lg62-practice">
    <NexoKitPractice practice={practice} reference={reference} etiqueta="LG 6.2 · Linguística" bench={lg38Bench} />
  </div>;
}
