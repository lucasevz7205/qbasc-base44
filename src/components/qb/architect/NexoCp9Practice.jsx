import React from 'react';
import { cp9Bench } from '@/lib/nexo/anatomy/cp9-bench.mjs';
import NexoKitPractice from './NexoKitPractice';

// Prática visual do CP 9 · Ciência Política. A bancada própria do kit recebe o mesmo modelo da correção.
export default function NexoCp9Practice({ practice, reference }) {
  return <NexoKitPractice practice={practice} reference={reference} etiqueta="CP 9 · Ciência Política" bench={cp9Bench} />;
}
