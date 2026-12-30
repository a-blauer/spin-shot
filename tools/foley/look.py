"""Pictures of sounds: the wave on top, below it what is in it over time (dark = nothing).  look.py OUT.png COLS file[:label] ...   (mp3 or wav or npy)"""
import sys, subprocess, numpy as np
from scipy import signal
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
SR = 44100
def load(f):
    if f.endswith('.npy'): x = np.load(f); return x.mean(1) if x.ndim == 2 else x
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return np.frombuffer(raw, np.float32).astype(float)
def sheet(items, out, cols=6, dmax=None, w=3.0, h=2.2):
    n = len(items); rows = -(-n // cols); fig = plt.figure(figsize=(cols * w, rows * h), dpi=100); gs = fig.add_gridspec(rows * 2, cols, height_ratios=[1, 3] * rows, hspace=0.12, wspace=0.12, left=0.02, right=0.995, top=0.97, bottom=0.02)
    for i, (lab, x) in enumerate(items):
        if dmax: x = x[:int(dmax * SR)]
        r, c = divmod(i, cols); a = fig.add_subplot(gs[r * 2, c]); b = fig.add_subplot(gs[r * 2 + 1, c]); d = len(x) / SR; pk = np.abs(x).max() + 1e-9
        k = max(1, len(x) // 700); m = len(x) // k * k; e = x[:m].reshape(-1, k); a.fill_between(np.linspace(0, d, len(e)), e.min(1) / pk, e.max(1) / pk, color='#333', lw=0); a.set_xlim(0, d); a.set_ylim(-1, 1); a.set_xticks([]); a.set_yticks([]); a.set_title(f'{lab}  {d:.2f}s', fontsize=7, pad=2)
        nf = 1024 if d > 0.12 else 256; f, t, S = signal.stft(np.concatenate([np.zeros(nf // 2), x, np.zeros(nf)]), SR, nperseg=nf, noverlap=nf - max(32, min(nf // 4, len(x) // 300)), boundary=None); S = 20 * np.log10(np.abs(S) + 1e-7); S -= S.max()
        fe = np.geomspace(60, 18000, 140); Y = np.stack([np.interp(fe, f, S[:, j]) for j in range(S.shape[1])], 1); b.imshow(Y, origin='lower', aspect='auto', vmin=-62, vmax=0, cmap='magma', extent=[0, d, 0, 1]); b.set_xticks([])
        b.set_yticks([np.log(q / 60) / np.log(300) for q in (100, 250, 1000, 4000, 12000)]); b.set_yticklabels(['100', '250', '1k', '4k', '12k'], fontsize=5) if c == 0 else b.set_yticklabels([])
    fig.savefig(out); plt.close(fig); print(out, n)
if __name__ == '__main__':
    it = []
    for q in sys.argv[3:]: f, _, l = q.partition(':'); it.append((l or f.split('/')[-1].rsplit('.', 1)[0], load(f)))
    sheet(it, sys.argv[1], int(sys.argv[2]))
