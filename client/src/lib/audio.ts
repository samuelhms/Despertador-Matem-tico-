let audioCtx: AudioContext | null = null;
let intervalId: number | null = null;

export function playAlarmAudio(ringtone: string) {
  // Initialize audio context only on user interaction / when needed
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  stopAlarmAudio(); // Clear any existing alarms

  const playTone = (freq: number, type: OscillatorType, duration: number, vol = 0.1) => {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    // Smooth attack and release to avoid clicking
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  };

  // Play pattern based on selected ringtone
  switch (ringtone) {
    case 'digital':
      intervalId = window.setInterval(() => {
        playTone(1200, 'square', 0.1, 0.05);
        setTimeout(() => playTone(1200, 'square', 0.1, 0.05), 150);
        setTimeout(() => playTone(1200, 'square', 0.1, 0.05), 300);
      }, 800);
      break;
      
    case 'birds':
      intervalId = window.setInterval(() => {
        const freq = 2000 + Math.random() * 1500;
        playTone(freq, 'sine', 0.15, 0.05);
        setTimeout(() => playTone(freq + 200, 'sine', 0.1, 0.05), 100);
      }, 500);
      break;
      
    case 'marimba':
      intervalId = window.setInterval(() => {
        playTone(440, 'sine', 0.5, 0.2);
        setTimeout(() => playTone(554, 'sine', 0.5, 0.15), 200);
      }, 1000);
      break;
      
    case 'classic':
    default:
      intervalId = window.setInterval(() => {
        playTone(800, 'sawtooth', 0.2, 0.1);
        setTimeout(() => playTone(800, 'sawtooth', 0.2, 0.1), 250);
      }, 1000);
      break;
  }
}

export function stopAlarmAudio() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}
