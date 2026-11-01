/** A soft synthesised squeak (no asset). The context is made on the first call, which is a tap, so autoplay rules allow it. */
export function createSqueak() {
  let context: AudioContext | null = null;
  return {
    play(pitch: number) {
      try {
        context ??= new AudioContext();
        void context.resume();
        const now = context.currentTime;
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620 * pitch, now);
        osc.frequency.exponentialRampToValueAtTime(1250 * pitch, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(900 * pitch, now + 0.17);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.connect(gain);
        gain.connect(context.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      } catch {
        // No audio: the bounce still plays.
      }
    },
    stop() {
      void context?.close();
      context = null;
    },
  };
}
