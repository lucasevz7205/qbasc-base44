import NexoRfPractice from './NexoRfPractice';
import { RF16 } from '@/lib/nexo/rf16-practices';
import { rf16Bench } from '@/lib/nexo/anatomy/rf16-bench.mjs';

// Prática visual do RF 1.6. A lógica e a bancada ficam nos módulos do kit; aqui só se fixam
// o rótulo e a bancada deste kit.
export default function NexoRf16Practice({ practice, reference }) {
  return <NexoRfPractice practice={practice} reference={reference} rotulo={RF16.rotulo} bench={rf16Bench} />;
}
