import NexoRfPractice from './NexoRfPractice';
import { RF15 } from '@/lib/nexo/rf15-practices';
import { rf15Bench } from '@/lib/nexo/anatomy/rf15-bench.mjs';

// Prática visual do RF 1.5. A lógica e a bancada ficam nos módulos do kit; aqui só se fixam
// o rótulo e a bancada deste kit.
export default function NexoRf15Practice({ practice, reference }) {
  return <NexoRfPractice practice={practice} reference={reference} rotulo={RF15.rotulo} bench={rf15Bench} />;
}
