#!/usr/bin/env python3
"""
Generate tactile documentary SFX bank (48 kHz WAV) and pre-baked zero-lag textures
(512px seamless Cotton Paper, 8-frame looping 512px film grain, 1920x1080 radial edge vignette).
Deterministic seeded output so local rebuilds match bit-for-bit.
"""
import math
import os
import wave
import numpy as np
from PIL import Image

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX_DIR = os.path.join(ROOT, "public", "audio", "sfx")
TEX_DIR = os.path.join(ROOT, "public", "textures")
os.makedirs(SFX_DIR, exist_ok=True)
os.makedirs(TEX_DIR, exist_ok=True)


def save_wav(path: str, samples: np.ndarray, sr: int = SR):
    samples = np.clip(samples, -0.95, 0.95)
    pcm = (samples * 32767.0).astype(np.int16)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def one_pole_lp(x: np.ndarray, cutoff_hz: float, sr: int = SR) -> np.ndarray:
    alpha = math.exp(-2.0 * math.pi * cutoff_hz / sr)
    y = np.empty_like(x)
    prev = 0.0
    for i in range(len(x)):
        prev = (1.0 - alpha) * x[i] + alpha * prev
        y[i] = prev
    return y


def one_pole_hp(x: np.ndarray, cutoff_hz: float, sr: int = SR) -> np.ndarray:
    return x - one_pole_lp(x, cutoff_hz, sr)


def generate_sfx():
    rng = np.random.default_rng(20261228)

    n = int(SR * 0.42)
    t = np.linspace(0, 0.42, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    env = np.sin(np.pi * (t / 0.42)) ** 1.6
    bp = one_pole_hp(one_pole_lp(noise, 1400), 220)
    tone = 0.18 * np.sin(2 * np.pi * (160 + 280 * (t / 0.42)) * t)
    save_wav(os.path.join(SFX_DIR, "whoosh.wav"), (bp * 0.65 + tone) * env * 0.75)

    n = int(SR * 0.36)
    t = np.linspace(0, 0.36, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    bursts = np.exp(-((t - 0.06) / 0.03) ** 2) + 0.85 * np.exp(-((t - 0.15) / 0.04) ** 2) + 0.7 * np.exp(-((t - 0.25) / 0.05) ** 2)
    save_wav(os.path.join(SFX_DIR, "paper_crinkle.wav"), one_pole_hp(one_pole_lp(noise, 5500), 1200) * bursts * 0.55)

    n = int(SR * 0.32)
    t = np.linspace(0, 0.32, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    env = np.minimum(t / 0.03, 1.0) * np.minimum((0.32 - t) / 0.05, 1.0)
    scrape = one_pole_hp(one_pole_lp(noise, 3400), 750)
    rub = 0.2 * np.sin(2 * np.pi * (420 + 180 * np.sin(2 * np.pi * 6 * t)) * t)
    save_wav(os.path.join(SFX_DIR, "marker_scrape.wav"), (scrape * 0.55 + rub * 0.25) * env * 0.7)

    n = int(SR * 0.08)
    t = np.linspace(0, 0.08, n, endpoint=False)
    click = rng.normal(0, 1, n) * np.exp(-t / 0.008)
    body = np.sin(2 * np.pi * 1650 * t) * np.exp(-t / 0.012)
    thud = np.sin(2 * np.pi * 240 * t) * np.exp(-t / 0.015)
    save_wav(os.path.join(SFX_DIR, "type_key.wav"), (one_pole_hp(click, 900) * 0.5 + body * 0.25 + thud * 0.35) * 0.7)

    n = int(SR * 0.14)
    t = np.linspace(0, 0.14, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    c1 = np.exp(-((t - 0.012) / 0.006) ** 2)
    c2 = 0.75 * np.exp(-((t - 0.058) / 0.008) ** 2)
    snap = one_pole_hp(one_pole_lp(noise, 7200), 1400) * (c1 + c2)
    ping = np.sin(2 * np.pi * 2400 * t) * (c1 * 0.25 + c2 * 0.15)
    save_wav(os.path.join(SFX_DIR, "shutter_click.wav"), (snap * 0.8 + ping) * 0.75)

    n = int(SR * 0.75)
    t = np.linspace(0, 0.75, n, endpoint=False)
    freq = 92.0 * np.exp(-t * 3.8) + 38.0
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * np.exp(-t / 0.28)
    punch = one_pole_lp(rng.normal(0, 1, n), 450) * np.exp(-t / 0.03) * 0.45
    save_wav(os.path.join(SFX_DIR, "sub_boom.wav"), (sub * 0.82 + punch) * 0.85)

    n = int(SR * 0.85)
    t = np.linspace(0, 0.85, n, endpoint=False)
    swell = np.where(t < 0.65, (t / 0.65) ** 2.4, np.exp(-(t - 0.65) / 0.08))
    noise = one_pole_hp(one_pole_lp(rng.normal(0, 1, n), 3800), 300)
    impact_t = np.maximum(t - 0.65, 0.0)
    impact = np.where(t >= 0.65, np.sin(2 * np.pi * 72 * impact_t) * np.exp(-impact_t / 0.12), 0.0)
    save_wav(os.path.join(SFX_DIR, "riser_hit.wav"), (noise * swell * 0.55 + impact * 0.75) * 0.8)


def generate_textures():
    rng = np.random.default_rng(20261228)
    size = 512
    base = np.full((size, size), 128.0, dtype=np.float32)
    fine = rng.normal(0, 8.5, (size, size)).astype(np.float32)
    fibers = np.zeros((size, size), dtype=np.float32)
    for _ in range(180):
        y, x, length = int(rng.integers(0, size)), int(rng.integers(0, size)), int(rng.integers(12, 42))
        val = float(rng.choice([-10.0, 10.0]))
        for k in range(length):
            fibers[y, (x + k) % size] += val * 0.35
    paper = np.clip(base + fine + fibers, 96, 160).astype(np.uint8)
    rgb = np.stack([paper, np.clip(paper - 2, 0, 255), np.clip(paper - 6, 0, 255)], axis=-1)
    Image.fromarray(rgb, mode="RGB").save(os.path.join(TEX_DIR, "cotton_paper_512.png"), optimize=True)

    for idx in range(8):
        g = np.clip(128.0 + rng.normal(0, 34.0, (512, 512)), 0, 255).astype(np.uint8)
        Image.fromarray(g, mode="L").save(os.path.join(TEX_DIR, f"grain_{idx}.png"), optimize=True)

    w, h = 1920, 1080
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.sqrt(((xx / w - 0.5) * 2.0) ** 2 * 0.85 + ((yy / h - 0.5) * 2.0) ** 2 * 1.05)
    alpha = np.clip((dist - 0.55) / 0.78, 0.0, 1.0) ** 1.85
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 8, 10, 14
    rgba[..., 3] = (alpha * 150.0).astype(np.uint8)
    Image.fromarray(rgba, mode="RGBA").save(os.path.join(TEX_DIR, "vignette_1920x1080.png"), optimize=True)


if __name__ == "__main__":
    generate_sfx()
    generate_textures()
    print("OK: Generated 7 SFX WAVs and 10 pre-baked texture PNGs.")
