import { afterEach, describe, expect, it, vi } from 'vitest';
import { AcousticsEngine } from './AcousticsEngine.ts';

class MockAudioParam {
  public value = 0;
  public readonly setTargetAtTime = vi.fn((target: number) => {
    this.value = target;
  });
  public readonly setValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
  public readonly exponentialRampToValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
}

class MockAudioNode {
  public readonly connect = vi.fn();
  public readonly disconnect = vi.fn();
}

class MockBufferSourceNode extends MockAudioNode {
  public buffer: AudioBuffer | null = null;
  public loop = false;
  public onended: (() => void) | null = null;
  public readonly start = vi.fn();
  public readonly stop = vi.fn(() => {
    this.onended?.();
  });
}

class MockBiquadFilterNode extends MockAudioNode {
  public type: BiquadFilterType = 'bandpass';
  public readonly frequency = new MockAudioParam();
  public readonly Q = new MockAudioParam();
}

class MockGainNode extends MockAudioNode {
  public readonly gain = new MockAudioParam();
}

interface AudioEnvMocks {
  readonly ctorCalls: () => number;
  readonly getLastContext: () => MockAudioContextInstance | null;
  readonly MockCtor: typeof AudioContext;
}

class MockAudioContextInstance {
  public sampleRate = 48000;
  public currentTime = 1.25;
  public state: AudioContextState = 'suspended';
  public readonly destination = {} as AudioDestinationNode;

  public readonly bufferSources: MockBufferSourceNode[] = [];
  public readonly filters: MockBiquadFilterNode[] = [];
  public readonly gains: MockGainNode[] = [];

  public readonly resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });
  public readonly suspend = vi.fn(() => {
    this.state = 'suspended';
    return Promise.resolve();
  });
  public readonly close = vi.fn(() => {
    this.state = 'closed';
    return Promise.resolve();
  });

  public createBuffer(_channels: number, length: number, sampleRate: number): AudioBuffer {
    const data = new Float32Array(length);
    return {
      length,
      duration: length / sampleRate,
      sampleRate,
      numberOfChannels: 1,
      getChannelData: () => data,
      copyFromChannel: vi.fn(),
      copyToChannel: vi.fn(),
    };
  }

  public createBufferSource(): AudioBufferSourceNode {
    const node = new MockBufferSourceNode();
    this.bufferSources.push(node);
    return node as unknown as AudioBufferSourceNode;
  }

  public createBiquadFilter(): BiquadFilterNode {
    const node = new MockBiquadFilterNode();
    this.filters.push(node);
    return node as unknown as BiquadFilterNode;
  }

  public createGain(): GainNode {
    const node = new MockGainNode();
    this.gains.push(node);
    return node as unknown as GainNode;
  }
}

function createAudioEnvMocks(): AudioEnvMocks {
  let count = 0;
  let lastInstance: MockAudioContextInstance | null = null;
  const Ctor = function MockAudioContext(): MockAudioContextInstance {
    count += 1;
    lastInstance = new MockAudioContextInstance();
    return lastInstance;
  } as unknown as typeof AudioContext;

  return {
    ctorCalls: () => count,
    getLastContext: () => lastInstance,
    MockCtor: Ctor,
  };
}

function createMockDocument(initialHidden = false): {
  readonly doc: Document;
  readonly setHidden: (hidden: boolean) => void;
  readonly listenerCount: () => number;
} {
  let hidden = initialHidden;
  const listeners = new Set<() => void>();
  const doc = {
    get hidden() {
      return hidden;
    },
    addEventListener(type: string, cb: EventListenerOrEventListenerObject) {
      if (type === 'visibilitychange' && typeof cb === 'function') {
        listeners.add(cb as () => void);
      }
    },
    removeEventListener(type: string, cb: EventListenerOrEventListenerObject) {
      if (type === 'visibilitychange' && typeof cb === 'function') {
        listeners.delete(cb as () => void);
      }
    },
  } as unknown as Document;

  return {
    doc,
    setHidden: (nextHidden: boolean) => {
      hidden = nextHidden;
      for (const listener of listeners) {
        listener();
      }
    },
    listenerCount: () => listeners.size,
  };
}

describe('AcousticsEngine procedural Web Audio lifecycle', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts strictly muted without creating AudioContext until explicit user gesture', () => {
    const mocks = createAudioEnvMocks();
    const docEnv = createMockDocument(false);
    const engine = new AcousticsEngine({
      audioContextCtor: mocks.MockCtor,
      doc: docEnv.doc,
      win: undefined,
    });

    expect(engine.isMuted()).toBe(true);
    expect(engine.isEnabled()).toBe(false);
    expect(engine.hasContext()).toBe(false);
    expect(mocks.ctorCalls()).toBe(0);

    // Intentar disparar pulso o modular sin haber activado no debe crear AudioContext
    engine.triggerCeramicResonance('water');
    engine.updateScrollEnergy(0.8);
    expect(mocks.ctorCalls()).toBe(0);
  });

  it('initializes pink noise graph on enable, modulates bandpass 240..520Hz, and fires 180ms ceramic pulses', async () => {
    const mocks = createAudioEnvMocks();
    const docEnv = createMockDocument(false);
    const engine = new AcousticsEngine({
      readScrollEnergy: () => 0.5,
      audioContextCtor: mocks.MockCtor,
      doc: docEnv.doc,
      win: undefined,
    });

    const active = await engine.setEnabled(true);
    expect(active).toBe(true);
    expect(engine.isMuted()).toBe(false);
    expect(mocks.ctorCalls()).toBe(1);

    const ctx = mocks.getLastContext();
    expect(ctx).not.toBeNull();
    if (!ctx) return;

    expect(ctx.resume).toHaveBeenCalledTimes(1);
    expect(ctx.gains[0]?.gain.setTargetAtTime).toHaveBeenCalledWith(0.03, 1.25, 0.16);

    // Verifica generacion matematica del buffer circular de ruido rosa dentro de [-1, 1]
    const sampleBuf = ctx.bufferSources[0]?.buffer;
    expect(sampleBuf).not.toBeNull();
    if (sampleBuf) {
      const pcm = sampleBuf.getChannelData(0);
      expect(pcm.some((v) => Math.abs(v) > 0.001)).toBe(true);
    }

    // Frecuencia bandpass modulada segun scrollEnergy [0, 1] -> [240 Hz, 520 Hz]
    engine.updateScrollEnergy(0);
    expect(ctx.filters[0]?.frequency.setTargetAtTime).toHaveBeenLastCalledWith(240, 1.25, 0.12);
    engine.updateScrollEnergy(1);
    expect(ctx.filters[0]?.frequency.setTargetAtTime).toHaveBeenLastCalledWith(520, 1.25, 0.12);

    // Resonancia ceramica: 1 fuente one-shot + 2 filtros bandpass Q=18 + desconexion al terminar
    engine.triggerCeramicResonance('bay');
    expect(ctx.bufferSources).toHaveLength(2);
    expect(ctx.filters).toHaveLength(3);
    expect(ctx.filters[1]?.Q.value).toBe(18);
    expect(ctx.filters[2]?.Q.value).toBe(18);

    const pulseSource = ctx.bufferSources[1];
    pulseSource?.stop();
    expect(pulseSource?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('suspends on visibilitychange hidden=true and reducedMotion=true, and cleans up on dispose()', async () => {
    const mocks = createAudioEnvMocks();
    const docEnv = createMockDocument(false);
    const engine = new AcousticsEngine({
      audioContextCtor: mocks.MockCtor,
      doc: docEnv.doc,
      win: undefined,
    });

    await engine.setEnabled(true);
    const ctx = mocks.getLastContext();
    expect(ctx).not.toBeNull();
    if (!ctx) return;

    expect(docEnv.listenerCount()).toBe(1);

    // Pestana oculta -> suspend automatico
    docEnv.setHidden(true);
    expect(ctx.suspend).toHaveBeenCalledTimes(1);

    // Regresa visible -> reanuda suavemente
    docEnv.setHidden(false);
    await Promise.resolve();
    expect(ctx.resume).toHaveBeenCalledTimes(2);

    // prefers-reduced-motion: reduce -> suspende y silencia
    engine.setReducedMotion(true);
    expect(engine.isMuted()).toBe(true);
    expect(ctx.suspend).toHaveBeenCalledTimes(2);

    // No permite reactivar mientras reducedMotion permanezca activo
    const retry = await engine.setEnabled(true);
    expect(retry).toBe(false);

    // dispose() libera nodos, listener visibilitychange y cierra AudioContext
    engine.dispose();
    expect(docEnv.listenerCount()).toBe(0);
    expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(ctx.bufferSources[0]?.disconnect).toHaveBeenCalledTimes(1);
    expect(ctx.filters[0]?.disconnect).toHaveBeenCalledTimes(1);
    expect(ctx.gains[0]?.disconnect).toHaveBeenCalledTimes(1);
  });
});
