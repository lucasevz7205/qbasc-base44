import { lg38Bench } from '@/lib/nexo/anatomy/lg38-bench.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-massa-practice.css';

// Prática visual dos kits da produção em massa (src/lib/nexo/massa): a folha do LG 3.8 recebe o
// mesmo modelo da correção; a etiqueta do cabeçalho vem do próprio kit.
export default function NexoMassaPractice({ practice, reference }) {
  return <div className="massa-practice">
    <NexoKitPractice practice={practice} reference={reference} etiqueta={practice?.etiqueta ?? 'NEXO'} bench={lg38Bench} />
  </div>;
}
