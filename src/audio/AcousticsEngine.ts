export type AcousticPulseKind = 'water' | 'room' | 'bay' | 'dossier';

export interface AcousticsEngineOptions {
  readonly readScrollEnergy?: () => number;
  readonly initialReducedMotion?: boolean;
  readonly audioContextCtor?: typeof AudioContext | undefined;
  readonly existingContext?: AudioContext | undefined;
  readonly doc?: Document | undefined;
  readonly win?: Window | undefined;
}

interface ActivePulseHandle {
  readonly stopAndDisconnect: () => void;
}

interface WindowWithAudio extends Window {
  readonly AudioContext?: typeof AudioContext;
  readonly webkitAudioContext?: typeof AudioContext;
}

const TARGET_AMBIENT_GAIN = 0.03; // <= 0.035 segun especificacion de murmullo sutil
const MIN_BANDPASS_HZ = 240;
const BANDPASS_SPAN_HZ = 280; // 240 Hz -> 520 Hz
const RESONATOR_Q = 18;
const PULSE_DURATION_SEC = 0.18;
const MIN_PULSE_INTERVAL_MS = 90;

const PULSE_PROFILES: Readonly<
  Record<AcousticPulseKind, { readonly f1: number; readonly f2: number; readonly peak: number }>
> = {
  water: { f1: 520, f2: 1040, peak: 0.022 },
  bay: { f1: 588, f2: 1176, peak: 0.02 },
  room: { f1: 440, f2: 880, peak: 0.018 },
  dossier: { f1: 660, f2: 1320, peak: 0.022 },
};

function resolveAudioContextCtor(win: Window | undefined): typeof AudioContext | undefined {
  if (!win) return undefined;
  const audioWin = win as WindowWithAudio;
  if (typeof audioWin.AudioContext === 'function') {
    return audioWin.AudioContext;
  }
  return typeof audioWin.webkitAudioContext === 'function' ? audioWin.webkitAudioContext : undefined;
}

function createPinkNoiseBuffer(ctx: AudioContext, durationSec = 3): AudioBuffer {
  const sampleRate = Math.max(ctx.sampleRate, 8000);
  const length = Math.max(Math.floor(sampleRate * durationSec), 1024);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const channel = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
    channel[i] = Math.max(-1, Math.min(1, pink));
  }

  // Fundido cruzado circular en extremos para bucle continuo sin clics
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.032), Math.floor(length * 0.25));
  for (let i = 0; i < fadeSamples; i += 1) {
    const t = i / fadeSamples;
    const tailIdx = length - fadeSamples + i;
    const headSample = channel[i] ?? 0;
    const tailSample = channel[tailIdx] ?? 0;
    const blended = tailSample * (1 - t) + headSample * t;
    channel[i] = blended;
    channel[tailIdx] = blended;
  }

  return buffer;
}

/**
 * Motor acustico 100 % procedural mediante Web Audio API (cero archivos multimedia externos).
 * Silenciado por defecto (muted = true); no instancia AudioContext hasta el gesto explicito del usuario.
 */
export class AcousticsEngine {
  private readonly readScrollEnergy: () => number;
  private readonly customCtor: typeof AudioContext | undefined;
  private readonly doc: Document | undefined;
  private readonly win: Window | undefined;

  private ctx: AudioContext | null = null;
  private pendingContext: AudioContext | null;
  private pinkBuffer: AudioBuffer | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;

  private muted = true;
  private reducedMotion: boolean;
  private disposed = false;
  private visibilityBound = false;
  private modulationRafId: number | null = null;
  private suspendTimerId: number | null = null;
  private lastPulseAtMs = 0;
  private readonly activePulses = new Set<ActivePulseHandle>();

  public constructor(options: AcousticsEngineOptions = {}) {
    this.readScrollEnergy = options.readScrollEnergy ?? (() => 0);
    this.reducedMotion = options.initialReducedMotion ?? false;
    this.customCtor = options.audioContextCtor;
    this.pendingContext = options.existingContext ?? null;
    this.doc = options.doc ?? (typeof document !== 'undefined' ? document : undefined);
    this.win = options.win ?? (typeof window !== 'undefined' ? window : undefined);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isEnabled(): boolean {
    return !this.muted && !this.reducedMotion && !this.disposed;
  }

  public hasContext(): boolean {
    return this.ctx !== null;
  }

  public async setEnabled(nextEnabled: boolean): Promise<boolean> {
    if (this.disposed) {
      this.muted = true;
      return false;
    }

    if (!nextEnabled) {
      this.muted = true;
      this.stopModulationLoop();
      this.rampDownAndScheduleSuspend();
      return false;
    }

    if (this.reducedMotion) {
      this.muted = true;
      return false;
    }

    const ready = this.ensureGraphInitialized();
    if (!ready || !this.ctx || !this.ambientGain) {
      this.muted = true;
      return false;
    }

    this.clearSuspendTimer();
    this.muted = false;

    if (!this.isDocumentHidden()) {
      await this.resumeAndRampUp();
      if (this.ctx.state !== 'running') {
        this.muted = true;
        return false;
      }
      return true;
    }

    await this.ctx.suspend();
    return true;
  }

  public setReducedMotion(nextReduced: boolean): void {
    this.reducedMotion = nextReduced;
    if (this.disposed || !this.ctx) return;

    if (nextReduced) {
      this.muted = true;
      this.stopModulationLoop();
      this.clearSuspendTimer();
      const now = this.ctx.currentTime;
      this.ambientGain?.gain.setTargetAtTime(0, now, 0.02);
      void this.ctx.suspend();
    }
  }

  public updateScrollEnergy(scrollEnergy: number): void {
    if (!this.ctx || !this.ambientFilter || this.muted || this.reducedMotion || this.disposed) {
      return;
    }
    const clamped = scrollEnergy <= 0 ? 0 : scrollEnergy >= 1 ? 1 : scrollEnergy;
    const targetHz = MIN_BANDPASS_HZ + clamped * BANDPASS_SPAN_HZ;
    this.ambientFilter.frequency.setTargetAtTime(targetHz, this.ctx.currentTime, 0.12);
  }

  public triggerCeramicResonance(kind: AcousticPulseKind): void {
    if (
      this.disposed ||
      this.muted ||
      this.reducedMotion ||
      !this.ctx ||
      !this.pinkBuffer ||
      this.isDocumentHidden() ||
      this.ctx.state !== 'running'
    ) {
      return;
    }

    const nowMs = Date.now();
    if (nowMs - this.lastPulseAtMs < MIN_PULSE_INTERVAL_MS) {
      return;
    }
    this.lastPulseAtMs = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const profile = PULSE_PROFILES[kind];

    const pulseSource = ctx.createBufferSource();
    pulseSource.buffer = this.pinkBuffer;
    pulseSource.loop = true;

    const resPrimary = ctx.createBiquadFilter();
    resPrimary.type = 'bandpass';
    resPrimary.frequency.value = profile.f1;
    resPrimary.Q.value = RESONATOR_Q;

    const resHarmonic = ctx.createBiquadFilter();
    resHarmonic.type = 'bandpass';
    resHarmonic.frequency.value = profile.f2;
    resHarmonic.Q.value = RESONATOR_Q;

    const pulseGain = ctx.createGain();
    pulseGain.gain.setValueAtTime(0.0001, now);
    pulseGain.gain.exponentialRampToValueAtTime(profile.peak, now + 0.014);
    pulseGain.gain.exponentialRampToValueAtTime(0.0001, now + PULSE_DURATION_SEC);

    pulseSource.connect(resPrimary);
    pulseSource.connect(resHarmonic);
    resPrimary.connect(pulseGain);
    resHarmonic.connect(pulseGain);
    pulseGain.connect(ctx.destination);

    let cleaned = false;
    const handle: ActivePulseHandle = {
      stopAndDisconnect: () => {
        if (cleaned) return;
        cleaned = true;
        this.activePulses.delete(handle);
        try {
          pulseSource.stop();
        } catch {
          // Ya finalizado
        }
        pulseSource.disconnect();
        resPrimary.disconnect();
        resHarmonic.disconnect();
        pulseGain.disconnect();
      },
    };

    this.activePulses.add(handle);
    pulseSource.onended = () => {
      handle.stopAndDisconnect();
    };

    const offsetSec = Math.max(0, Math.min(this.pinkBuffer.duration - 0.25, Math.random() * 1.4));
    pulseSource.start(now, offsetSec);
    pulseSource.stop(now + PULSE_DURATION_SEC + 0.01);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.muted = true;
    this.stopModulationLoop();
    this.clearSuspendTimer();

    if (this.doc && this.visibilityBound) {
      this.doc.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.visibilityBound = false;
    }

    for (const handle of [...this.activePulses]) {
      handle.stopAndDisconnect();
    }

    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
      } catch {
        // Ya detenido
      }
      this.ambientSource.disconnect();
      this.ambientSource = null;
    }

    if (this.ambientFilter) {
      this.ambientFilter.disconnect();
      this.ambientFilter = null;
    }

    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }

    this.pinkBuffer = null;

    if (this.ctx) {
      const closing = this.ctx;
      this.ctx = null;
      void closing.close();
    }
  }

  private ensureGraphInitialized(): boolean {
    if (this.ctx !== null) return true;

    let ctx = this.pendingContext;
    this.pendingContext = null;
    if (!ctx) {
      const AudioCtxCtor = this.customCtor ?? resolveAudioContextCtor(this.win);
      if (!AudioCtxCtor) return false;
      ctx = new AudioCtxCtor();
    }

    const pinkBuffer = createPinkNoiseBuffer(ctx, 3);

    const source = ctx.createBufferSource();
    source.buffer = pinkBuffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = MIN_BANDPASS_HZ;
    filter.Q.value = 1.45;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.ctx = ctx;
    this.pinkBuffer = pinkBuffer;
    this.ambientSource = source;
    this.ambientFilter = filter;
    this.ambientGain = gain;

    if (this.doc && !this.visibilityBound) {
      this.doc.addEventListener('visibilitychange', this.handleVisibilityChange);
      this.visibilityBound = true;
    }

    return true;
  }

  private isDocumentHidden(): boolean {
    return this.doc?.hidden === true;
  }

  private canResumeOutput(): boolean {
    return (
      this.ctx !== null &&
      this.ambientGain !== null &&
      !this.disposed &&
      !this.muted &&
      !this.reducedMotion &&
      !this.isDocumentHidden()
    );
  }

  private async resumeAndRampUp(): Promise<void> {
    if (!this.ctx || !this.ambientGain || this.disposed) return;
    if (this.ctx.state === 'suspended') {
      const timerHost = this.win ?? globalThis;
      let resolveTimeout: (() => void) | undefined;
      const timeoutPromise = new Promise<void>((resolve) => {
        resolveTimeout = resolve;
      });
      const timeoutId = timerHost.setTimeout(() => {
        resolveTimeout?.();
      }, 250);
      try {
        await Promise.race([this.ctx.resume().catch(() => undefined), timeoutPromise]);
      } finally {
        timerHost.clearTimeout(timeoutId);
      }
    }
    if (!this.canResumeOutput() || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(TARGET_AMBIENT_GAIN, now, 0.16);
    this.updateScrollEnergy(this.readScrollEnergy());
    this.startModulationLoop();
  }

  private rampDownAndScheduleSuspend(): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(0, now, 0.045);

    this.clearSuspendTimer();
    const timerHost = this.win ?? globalThis;
    this.suspendTimerId = timerHost.setTimeout(() => {
      this.suspendTimerId = null;
      if (this.muted && this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend();
      }
    }, 140);
  }

  private clearSuspendTimer(): void {
    if (this.suspendTimerId === null) return;
    const timerHost = this.win ?? globalThis;
    timerHost.clearTimeout(this.suspendTimerId);
    this.suspendTimerId = null;
  }

  private startModulationLoop(): void {
    if (this.modulationRafId !== null || !this.win || typeof this.win.requestAnimationFrame !== 'function') {
      return;
    }
    const tick = (): void => {
      if (this.disposed || this.muted || this.reducedMotion || this.isDocumentHidden()) {
        this.modulationRafId = null;
        return;
      }
      this.updateScrollEnergy(this.readScrollEnergy());
      this.modulationRafId = this.win?.requestAnimationFrame(tick) ?? null;
    };
    this.modulationRafId = this.win.requestAnimationFrame(tick);
  }

  private stopModulationLoop(): void {
    if (this.modulationRafId === null || !this.win || typeof this.win.cancelAnimationFrame !== 'function') {
      this.modulationRafId = null;
      return;
    }
    this.win.cancelAnimationFrame(this.modulationRafId);
    this.modulationRafId = null;
  }

  private readonly handleVisibilityChange = (): void => {
    if (!this.ctx || this.disposed) return;
    if (this.isDocumentHidden()) {
      this.stopModulationLoop();
      this.clearSuspendTimer();
      this.ambientGain?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      void this.ctx.suspend();
    } else if (!this.muted && !this.reducedMotion) {
      void this.resumeAndRampUp();
    }
  };
}
