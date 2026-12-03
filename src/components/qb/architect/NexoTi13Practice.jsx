import { ti13Bench } from '@/lib/nexo/anatomy/ti13-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-ti13-practice.css';

// Prática visual do TI 1.3 · PowerPoint. O monitor mostra a janela do PowerPoint, desenhada a
// partir do mesmo modelo e da mesma resposta que a correção usa.
export default function NexoTi13Practice({ practice, reference }) {
  return <NexoKitPractice practice={practice} reference={reference} etiqueta="TI 1.3 · PowerPoint" bench={ti13Bench} />;
}
