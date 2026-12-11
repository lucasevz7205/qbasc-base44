import NexoKitPractice from './NexoKitPractice';
import { segundaTiDcBench } from '@/lib/nexo/segunda-ti-dc-practice';
export default function NexoSegundaTiDcPractice({ practice, reference, topicId }) {
  return <NexoKitPractice practice={practice} reference={reference} etiqueta={topicId === 'dc-2a' ? 'DC 2a · Parecer constitucional' : 'TI 5.1 · Revisão de pedidos'} bench={segundaTiDcBench} />;
}
