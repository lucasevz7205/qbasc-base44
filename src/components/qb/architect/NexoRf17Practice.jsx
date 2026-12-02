import NexoRfPractice from './NexoRfPractice';
import { RF17 } from '@/lib/nexo/rf17-practices';
import { rf17Bench } from '@/lib/nexo/anatomy/rf17-bench.mjs';

// Prática visual do RF 1.7. A lógica e a bancada ficam nos módulos do kit; aqui só se fixam
// o rótulo e a bancada deste kit.
export default function NexoRf17Practice({ practice, reference }) {
  return <NexoRfPractice practice={practice} reference={reference} rotulo={RF17.rotulo} bench={rf17Bench} />;
}
