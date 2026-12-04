import { lg38Bench } from '@/lib/nexo/anatomy/lg38-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-lg38-practice.css';

// Prática visual do LG 3.8 · Linguística. A folha do parágrafo recebe o mesmo modelo da correção.
export default function NexoLg38Practice({ practice, reference }) {
  return <div className="lg38-practice">
    <NexoKitPractice practice={practice} reference={reference} etiqueta="LG 3.8 · Linguística" bench={lg38Bench} />
  </div>;
}
