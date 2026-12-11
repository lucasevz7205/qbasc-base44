import { ti51Activities, recommendTi51Practice } from './ti51-practices.js';
import { dc2aActivities, recommendDc2aPractice } from './dc2a-practices.js';
import { da51Activities, recommendDa51Practice } from './da51-practices.js';
import { da52Activities, recommendDa52Practice } from './da52-practices.js';

export const MONDAY_KITS = [
  { topicId: 'ti-5-1', activities: ti51Activities, recommend: recommendTi51Practice, component: 'NexoSegundaTiDcPractice' },
  { topicId: 'dc-2a', activities: dc2aActivities, recommend: recommendDc2aPractice, component: 'NexoSegundaTiDcPractice' },
  { topicId: 'da-5-1', activities: da51Activities, recommend: recommendDa51Practice, component: 'NexoDaPoderesPractice' },
  { topicId: 'da-5-2', activities: da52Activities, recommend: recommendDa52Practice, component: 'NexoDaPoderesPractice' },
];
