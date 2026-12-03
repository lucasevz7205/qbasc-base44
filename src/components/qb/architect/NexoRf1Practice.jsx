import NexoRfPractice from './NexoRfPractice';
import { RF1 } from '@/lib/nexo/rf1-pipeline';
import { rf1Bench } from '@/lib/nexo/anatomy/rf1-bench.mjs';

// Prática visual do RF 1 (pipeline de transcrição no tempo). A lógica e o trilho ficam nos módulos
// do kit; aqui só se fixam o rótulo e a bancada deste kit.
export default function NexoRf1Practice({ practice, reference }) {
  return <NexoRfPractice practice={practice} reference={reference} rotulo={RF1.rotulo} bench={rf1Bench} />;
}
