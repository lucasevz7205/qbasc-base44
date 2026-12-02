import React from 'react';
import { ti11Bench } from '@/lib/nexo/anatomy/ti11-bench.mjs';
import NexoKitPractice from './NexoKitPractice';

// Prática visual do TI 1.1 · Word. A bancada própria do kit recebe o mesmo modelo da correção.
export default function NexoTi11Practice({ practice, reference }) {
  return <NexoKitPractice practice={practice} reference={reference} etiqueta="TI 1.1 · Word" bench={ti11Bench} />;
}
