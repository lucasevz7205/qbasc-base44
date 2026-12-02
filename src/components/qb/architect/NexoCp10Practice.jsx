import React from 'react';
import { cp10Bench } from '@/lib/nexo/anatomy/cp10-bench.mjs';
import NexoKitPractice from './NexoKitPractice';

// Prática visual do CP 10 · Ciência Política. A bancada própria do kit recebe o mesmo modelo da correção.
export default function NexoCp10Practice({ practice, reference }) {
  return <NexoKitPractice practice={practice} reference={reference} etiqueta="CP 10 · Ciência Política" bench={cp10Bench} />;
}
