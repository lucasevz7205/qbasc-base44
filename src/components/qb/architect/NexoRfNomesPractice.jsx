import { rfNomesBench } from '@/lib/nexo/anatomy/rf-nomes-galeria.mjs';
import NexoKitPractice from './NexoKitPractice';
import './nexo-rf-nomes-practice.css';

// Práticas «Modelos de ASR pelo nome» (RF 1.1 e 1.2). A galeria recebe o mesmo modelo da correção:
// cada placa só mostra o esquema do modelo depois de conferir.
export default function NexoRfNomesPractice({ practice, reference }) {
  return <div className="rfn-practice">
    <NexoKitPractice practice={practice} reference={reference} etiqueta={practice?.etiqueta ?? 'RF · Modelos de ASR'} bench={rfNomesBench} />
  </div>;
}
