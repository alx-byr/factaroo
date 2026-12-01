# Erzeugt den Factaroo-Jingle (Klangmarke): kurze aufsteigende Tonfolge, "Hüpfer" + "Ding"
import numpy as np, wave, sys
sr = 44100
def tone(freq, dur, vol=0.5, decay=6.0):
    t = np.linspace(0, dur, int(sr*dur), endpoint=False)
    env = np.minimum(1, t*80) * np.exp(-decay*t)          # schneller Anschlag, weiches Ausklingen
    wave_ = np.sin(2*np.pi*freq*t) + 0.3*np.sin(2*np.pi*2*freq*t) + 0.1*np.sin(2*np.pi*3*freq*t)
    return vol*env*wave_
def hop(f0, f1, dur, vol=0.35):                            # kurzer Glissando-"Hüpfer"
    t = np.linspace(0, dur, int(sr*dur), endpoint=False)
    f = np.linspace(f0, f1, t.size)
    ph = 2*np.pi*np.cumsum(f)/sr
    env = np.sin(np.pi*t/dur)
    return vol*env*np.sin(ph)
silence = lambda d: np.zeros(int(sr*d))
parts = [hop(392, 784, 0.12), silence(0.05), hop(440, 880, 0.12), silence(0.08),
         tone(659.25, 0.18, 0.45, 8), tone(783.99, 0.18, 0.45, 8), tone(1046.5, 1.1, 0.5, 3.5)]
sig = np.concatenate(parts)
sig = sig / np.max(np.abs(sig)) * 0.8
out = sys.argv[1]
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((sig*32767).astype(np.int16).tobytes())
print(out, round(sig.size/sr,2), 's')
