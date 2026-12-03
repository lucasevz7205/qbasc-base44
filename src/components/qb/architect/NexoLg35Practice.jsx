import { lg35Bench } from '@/lib/nexo/anatomy/lg35-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-lg35-practice.css';

// Prática visual do LG 3.5. A galé de palavras recebe o mesmo modelo da correção.
export default function NexoLg35Practice({ practice, reference }) {
  return <div className="lg35-practice">
    <NexoKitPractice practice={practice} reference={reference} etiqueta="LG 3.5 · A palavra" bench={lg35Bench} />
  </div>;
}
