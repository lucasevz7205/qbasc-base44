import { lg36Bench } from '@/lib/nexo/anatomy/lg36-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-lg36-practice.css';

// Prática visual do LG 3.6 · Compreensão interpretativa. A folha anotada recebe o mesmo modelo da correção.
export default function NexoLg36Practice({ practice, reference }) {
  return <NexoKitPractice practice={practice} reference={reference} etiqueta="LG 3.6 · Compreensão interpretativa" bench={lg36Bench} className="lg36-practice" />;
}
