// Aviso do navegador no fim do bloco e do descanso: notificação do sistema (se permitida) e um som curto.
// Tudo é opcional: sem permissão ou sem áudio, o aviso continua só na tela do app.

let audio = null;

/** Chamar dentro de um clique do usuário: libera o som e pede permissão de notificação uma vez. */
export async function prepareBlockAlert() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context && !audio) audio = new Context();
    if (audio?.state === 'suspended') await audio.resume();
  } catch { /* Sem áudio, a notificação e a tela bastam. */ }
  try {
    if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
  } catch { /* Alguns navegadores não aceitam o pedido; segue só na tela. */ }
  return notificationPermission();
}

export function notificationPermission() {
  try { return 'Notification' in window ? Notification.permission : 'unsupported'; }
  catch { return 'unsupported'; }
}

function chime() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!audio && Context) audio = new Context();
    if (!audio) return;
    if (audio.state === 'suspended') void audio.resume();
    const start = audio.currentTime + 0.02;
    [880, 1175, 1568].forEach((freq, index) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const at = start + index * 0.22;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + 0.55);
    });
  } catch { /* O som é só um reforço. */ }
}

export function fireBlockAlert(title, body) {
  chime();
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const note = new Notification(title, { body, tag: 'qbasc-bloco', renotify: true });
      note.onclick = () => { window.focus(); note.close(); };
    }
  } catch { /* Navegadores que só notificam via service worker ficam com o som e a tela. */ }
}
