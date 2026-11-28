#!/usr/bin/env python3
"""
Fists of Doom 2.0: Toronto — Offline Python Photorealistic PBR Asset Pipeline
-----------------------------------------------------------------------------
Downloads 100% CC0 (Public Domain) scanned photographic PBR textures & 360°
sky panoramas from Poly Haven, bakes realistic Toronto architectural facades
(separating reflective daytime glazing from nighttime interior emissive maps
with true tangent-space normal maps), generates multi-leaf alpha-tested tree
foliage cards, wet-asphalt puddle roughness, and character/gauntlet PBR maps,
and packs everything into compact GPU-friendly `.webp` files in `static/pbr/`.
"""

from __future__ import annotations

import io
import json
import math
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
from scipy.ndimage import gaussian_filter, sobel

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "static" / "pbr"
CACHE_DIR = ROOT / "tools" / "_pbr_cache"
OUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

UA = {"User-Agent": "FistsOfDoom2-AssetBuilder/2.0"}


def fetch_bytes(url: str, cache_name: str) -> bytes:
    cp = CACHE_DIR / cache_name
    if cp.is_file() and cp.stat().st_size > 1024:
        return cp.read_bytes()
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        data = r.read()
    cp.write_bytes(data)
    return data


def fetch_ph_files(asset_id: str) -> dict:
    raw = fetch_bytes(f"https://api.polyhaven.com/files/{asset_id}", f"meta_{asset_id}.json")
    return json.loads(raw.decode("utf-8"))


def download_ph_map(asset_id: str, map_key: str, res: str = "1k") -> Image.Image:
    meta = fetch_ph_files(asset_id)
    aliases = {
        "Diffuse": ("Diffuse", "col1", "Color", "albedo"),
        "nor_gl": ("nor_gl", "Normal", "nor_dx"),
        "Rough": ("Rough", "Roughness", "rough_ao"),
    }.get(map_key, (map_key,))
    entry = None
    for k in aliases:
        if k in meta:
            entry = meta[k]
            break
    if not entry:
        raise KeyError(f"{asset_id} missing {map_key} (keys={list(meta.keys())})")
    if res in entry:
        fmts = entry[res]
        url = (fmts.get("jpg") or fmts.get("png") or {}).get("url")
    elif "2k" in entry:
        fmts = entry["2k"]
        url = (fmts.get("jpg") or fmts.get("png") or {}).get("url")
    elif "url" in entry:
        url = entry["url"]
    else:
        raise KeyError(f"{asset_id} missing {map_key}/{res}")
    ext = Path(url.split("?")[0]).suffix or ".jpg"
    raw = fetch_bytes(url, f"{asset_id}_{map_key}_{res}{ext}")
    return Image.open(io.BytesIO(raw)).convert("RGB")


def save_webp(img: Image.Image, name: str, size: tuple[int, int] | None = None, quality: int = 84) -> None:
    if size and img.size != size:
        img = img.resize(size, Image.Resampling.LANCZOS)
    dest = OUT_DIR / name
    img.save(dest, "WEBP", quality=quality, method=5)


def height_to_normal(height: np.ndarray, strength: float = 3.0) -> Image.Image:
    """Converts a [0..1] float heightmap into an OpenGL tangent-space RGB normal map."""
    h = np.asarray(height, dtype=np.float32)
    dx = sobel(h, axis=1, mode="wrap") * strength
    dy = sobel(h, axis=0, mode="wrap") * strength
    nx = -dx
    ny = dy  # OpenGL Y+ up
    nz = np.ones_like(h)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack(
        [
            np.clip((nx * inv_len * 0.5 + 0.5) * 255.0, 0, 255),
            np.clip((ny * inv_len * 0.5 + 0.5) * 255.0, 0, 255),
            np.clip((nz * inv_len * 0.5 + 0.5) * 255.0, 0, 255),
        ],
        axis=-1,
    ).astype(np.uint8)
    return Image.fromarray(rgb, "RGB")


def blend_normal_maps(base_n: Image.Image, detail_n: Image.Image, detail_weight: float = 0.65) -> Image.Image:
    """Reoriented-style tangent-space normal map blending."""
    a = (np.asarray(base_n.convert("RGB"), dtype=np.float32) / 255.0) * 2.0 - 1.0
    b = (np.asarray(detail_n.convert("RGB"), dtype=np.float32) / 255.0) * 2.0 - 1.0
    nx = a[..., 0] + b[..., 0] * detail_weight
    ny = a[..., 1] + b[..., 1] * detail_weight
    nz = np.maximum(0.05, a[..., 2] * b[..., 2])
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    out = np.stack(
        [
            np.clip((nx * inv * 0.5 + 0.5) * 255.0, 0, 255),
            np.clip((ny * inv * 0.5 + 0.5) * 255.0, 0, 255),
            np.clip((nz * inv * 0.5 + 0.5) * 255.0, 0, 255),
        ],
        axis=-1,
    ).astype(np.uint8)
    return Image.fromarray(out, "RGB")


def tile_img(img: Image.Image, target_sz: int, repeats: int = 2) -> Image.Image:
    cell = target_sz // repeats
    sm = img.resize((cell, cell), Image.Resampling.LANCZOS)
    out = Image.new("RGB", (target_sz, target_sz))
    for y in range(repeats):
        for x in range(repeats):
            out.paste(sm, (x * cell, y * cell))
    return out


def make_fBm(sz: int, seed: int = 7, octaves: int = 4) -> np.ndarray:
    rng = np.random.default_rng(seed)
    acc = np.zeros((sz, sz), dtype=np.float32)
    amp = 0.55
    for o in range(octaves):
        grid = max(4, 4 << o)
        raw = rng.random((grid, grid), dtype=np.float32)
        up = np.asarray(
            Image.fromarray((raw * 255).astype(np.uint8)).resize((sz, sz), Image.Resampling.BICUBIC),
            dtype=np.float32,
        ) / 255.0
        acc += up * amp
        amp *= 0.5
    acc -= acc.min()
    acc /= max(1e-6, acc.max())
    return acc


def build_base_surfaces() -> dict[str, tuple[Image.Image, Image.Image, Image.Image]]:
    print("[1/5] Downloading & packing CC0 Poly Haven photorealistic base surfaces...")
    assets = {
        "asphalt": ("asphalt_02", (1024, 1024)),
        "sidewalk": ("granite_tile", (1024, 1024)),
        "concrete": ("concrete_floor_worn_001", (1024, 1024)),
        "brick": ("red_brick_03", (1024, 1024)),
        "stone": ("sandstone_blocks_05", (1024, 1024)),
        "grass": ("leafy_grass", (1024, 1024)),
        "bark": ("bark_brown_02", (512, 512)),
        "denim": ("denmin_fabric_02", (512, 512)),
        "leather": ("brown_leather", (512, 512)),
        "metal": ("metal_plate", (512, 512)),
    }
    loaded: dict[str, tuple[Image.Image, Image.Image, Image.Image]] = {}
    for key, (ph_id, sz) in assets.items():
        diff = download_ph_map(ph_id, "Diffuse", "1k").resize(sz, Image.Resampling.LANCZOS)
        nor = download_ph_map(ph_id, "nor_gl", "1k").resize(sz, Image.Resampling.LANCZOS)
        rough = download_ph_map(ph_id, "Rough", "1k").convert("L").resize(sz, Image.Resampling.LANCZOS)
        loaded[key] = (diff, nor, rough)

        if key == "asphalt":
            # Darken slightly for crisp Toronto wet-downtown asphalt + add realistic rainwater puddle roughness
            diff_dark = ImageEnhance.Brightness(diff).enhance(0.62)
            diff_dark = ImageEnhance.Contrast(diff_dark).enhance(1.18)
            save_webp(diff_dark, "asphalt_diff.webp", quality=85)
            save_webp(nor, "asphalt_norm.webp", quality=88)
            r_arr = np.asarray(rough, dtype=np.float32) / 255.0
            puddle = make_fBm(sz[0], seed=42, octaves=4)
            # Only ~18% of surface forms glossy rainwater puddles; rest stays crisp granular asphalt!
            wet_mask = np.clip((puddle - 0.64) / 0.16, 0.0, 1.0)
            r_wet = r_arr * (1.0 - wet_mask * 0.86) + 0.07 * wet_mask
            r_wet = np.clip(r_wet * 255.0, 16, 245).astype(np.uint8)
            save_webp(Image.fromarray(r_wet, "L"), "asphalt_rough.webp", quality=84)
            # Also dry daytime asphalt roughness (subtle sheen, never plastic)
            r_dry = np.clip((r_arr * 0.85 + 0.12) * 255.0, 55, 245).astype(np.uint8)
            save_webp(Image.fromarray(r_dry, "L"), "asphalt_day_rough.webp", quality=84)
        elif key == "sidewalk":
            # Toronto downtown granite/concrete sidewalk slabs with subtle expansion joint lines
            sw = ImageEnhance.Color(diff).enhance(0.35)
            sw = ImageEnhance.Brightness(sw).enhance(0.95)
            draw = ImageDraw.Draw(sw)
            # Subtle 2x2 slab joints matching 4m tile
            for pos in (0, 512):
                draw.line([(pos, 0), (pos, 1024)], fill=(38, 42, 48), width=4)
                draw.line([(0, pos), (1024, pos)], fill=(38, 42, 48), width=4)
            save_webp(sw, "sidewalk_diff.webp", quality=85)
            save_webp(nor, "sidewalk_norm.webp", quality=88)
            save_webp(rough, "sidewalk_rough.webp", quality=82)
        elif key == "grass":
            # Natural Canadian park turf (rich deep chlorophyll, never radioactive neon green!)
            g = ImageEnhance.Color(diff).enhance(0.88)
            g = ImageEnhance.Brightness(g).enhance(0.82)
            save_webp(g, "grass_diff.webp", quality=85)
            save_webp(nor, "grass_norm.webp", quality=86)
            save_webp(rough, "grass_rough.webp", quality=80)
        elif key == "leather":
            # Recolor real creased leather scan into tactical matte-charcoal combat leather for gloves/boots!
            l_gray = ImageOps.grayscale(diff)
            l_rgb = ImageOps.colorize(l_gray, black=(14, 16, 20), white=(78, 84, 94))
            save_webp(l_rgb, "tactical_leather_diff.webp", quality=86)
            save_webp(nor, "tactical_leather_norm.webp", quality=88)
            save_webp(rough, "tactical_leather_rough.webp", quality=82)
        elif key == "metal":
            # Brushed tactical gunmetal plate for gauntlets & combat robots
            m = ImageEnhance.Color(diff).enhance(0.25)
            m = ImageEnhance.Brightness(m).enhance(0.85)
            save_webp(m, "robot_metal_diff.webp", quality=86)
            save_webp(nor, "robot_metal_norm.webp", quality=88)
            save_webp(rough, "robot_metal_rough.webp", quality=84)
        elif key == "denim":
            # Neutral-luminance real woven fabric texture so per-archetype vertex/material color tints cleanly!
            d_gray = ImageOps.grayscale(diff)
            d_norm = ImageOps.autocontrast(d_gray, cutoff=2)
            # Keep high mean brightness (~215) so multiplying by clothing hex color stays vibrant & true!
            arr = np.asarray(d_norm, dtype=np.float32)
            arr = np.clip(165.0 + (arr / 255.0) * 90.0, 120, 255).astype(np.uint8)
            save_webp(Image.fromarray(arr, "L").convert("RGB"), "fabric_weave_diff.webp", quality=84)
            save_webp(nor, "fabric_weave_norm.webp", quality=86)
            save_webp(rough, "fabric_weave_rough.webp", quality=82)
        else:
            save_webp(diff, f"{key}_diff.webp", quality=85)
            save_webp(nor, f"{key}_norm.webp", quality=86)
            save_webp(rough, f"{key}_rough.webp", quality=82)
        print(f"   ✓ {key} ({ph_id})")
    return loaded


def build_sky_hdris() -> None:
    print("[2/5] Downloading & baking 360° CC0 Photographic Toronto Day & Night Sky Panoramas...")
    # Daytime clear/partly-cloudy real sky
    day_img = download_ph_map("kloofendal_48d_partly_cloudy_puresky", "tonemapped")
    day_img = ImageEnhance.Color(day_img).enhance(1.06)
    day_img = ImageEnhance.Contrast(day_img).enhance(1.04)
    save_webp(day_img, "sky_day.webp", size=(2048, 1024), quality=86)

    # Nighttime urban skyline reflection + clear starry night sky dome
    night_env = download_ph_map("shanghai_bund", "tonemapped")
    night_env = ImageEnhance.Brightness(night_env).enhance(0.85)
    save_webp(night_env, "env_night.webp", size=(1024, 512), quality=84)

    night_sky = download_ph_map("kloppenheim_02", "tonemapped")
    # Blend gentle warm urban city horizon glow along the equator for authentic Toronto light pollution!
    ns_arr = np.asarray(night_sky.resize((2048, 1024), Image.Resampling.LANCZOS), dtype=np.float32)
    y_coords = np.linspace(0.0, 1.0, 1024, dtype=np.float32)[:, None, None]
    horizon_glow = np.exp(-((y_coords - 0.50) / 0.085) ** 2)
    glow_rgb = np.array([[[48.0, 36.0, 52.0]]], dtype=np.float32)
    ns_arr = np.clip(ns_arr * 0.88 + horizon_glow * glow_rgb, 0, 255).astype(np.uint8)
    save_webp(Image.fromarray(ns_arr, "RGB"), "sky_night.webp", quality=85)
    print("   ✓ sky_day.webp, sky_night.webp, env_night.webp")


def build_toronto_facades(bases: dict[str, tuple[Image.Image, Image.Image, Image.Image]]) -> None:
    """
    Pre-bakes crisp 1024x1024 PBR Toronto architectural facade atlases:
    - Albedo (CLEAN daytime architectural glass/brick/stone — ZERO fake yellow daytime stickers!)
    - Emissive (Warm lit office/condo interiors for NIGHT only!)
    - Normal (True tangent-space normal map combining real brick/stone scan + window recesses & mullions!)
    - Roughness (Mirror-smooth reflective glass panes vs matte brick/stone/concrete!)
    """
    print("[3/5] Baking photorealistic Toronto architectural facade PBR atlases...")
    SZ = 1024
    CELL = SZ // 8  # 8x8 windows = 32m x 28m real-world tile

    brick_t = tile_img(bases["brick"][0], SZ, 2)
    brick_n = tile_img(bases["brick"][1], SZ, 2)
    brick_r = tile_img(bases["brick"][2].convert("RGB"), SZ, 2).convert("L")

    stone_t = tile_img(bases["stone"][0], SZ, 2)
    stone_n = tile_img(bases["stone"][1], SZ, 2)
    stone_r = tile_img(bases["stone"][2].convert("RGB"), SZ, 2).convert("L")

    conc_t = tile_img(bases["concrete"][0], SZ, 2)
    conc_n = tile_img(bases["concrete"][1], SZ, 2)
    conc_r = tile_img(bases["concrete"][2].convert("RGB"), SZ, 2).convert("L")

    metal_t = tile_img(bases["metal"][0], SZ, 2)
    metal_n = tile_img(bases["metal"][1], SZ, 2)

    styles = {
        "glass":     dict(wall="metal", tint=(38, 60, 78), frame=(42, 54, 66), glass=(24, 48, 68), full=True,  lit_p=0.40, balcony=False, seed=11),
        "condo":     dict(wall="conc",  tint=(58, 72, 86), frame=(46, 56, 66), glass=(28, 52, 70), full=True,  lit_p=0.44, balcony=True,  seed=23),
        "dark":      dict(wall="metal", tint=(22, 26, 34), frame=(26, 30, 38), glass=(18, 28, 42), full=True,  lit_p=0.28, balcony=False, seed=37),
        "office":    dict(wall="conc",  tint=(118, 120, 124), frame=(64, 70, 78), glass=(30, 44, 58), full=False, lit_p=0.35, balcony=False, seed=41),
        "brick":     dict(wall="brick", tint=(195, 130, 108), frame=(72, 58, 52), glass=(24, 30, 36), full=False, lit_p=0.48, balcony=False, seed=53, arch=True),
        "warehouse": dict(wall="brick", tint=(178, 105, 82),  frame=(54, 48, 46), glass=(22, 28, 34), full=False, lit_p=0.52, balcony=False, seed=67, arch=True),
        "victorian": dict(wall="brick", tint=(198, 122, 96),  frame=(218, 206, 182), glass=(26, 28, 32), full=False, lit_p=0.50, balcony=False, seed=79, lintel=True),
        "stone":     dict(wall="stone", tint=(206, 194, 172), frame=(175, 162, 140), glass=(28, 34, 40), full=False, lit_p=0.46, balcony=False, seed=89, lintel=True),
        "concrete":  dict(wall="conc",  tint=(148, 144, 138), frame=(88, 86, 82), glass=(26, 34, 44), full=False, lit_p=0.32, balcony=False, seed=97),
    }

    for name, cfg in styles.items():
        rng = np.random.default_rng(cfg["seed"])
        if cfg["wall"] == "brick":
            base_c, base_n, base_r = brick_t.copy(), brick_n.copy(), brick_r.copy()
        elif cfg["wall"] == "stone":
            base_c, base_n, base_r = stone_t.copy(), stone_n.copy(), stone_r.copy()
        elif cfg["wall"] == "metal":
            base_c, base_n, base_r = metal_t.copy(), metal_n.copy(), Image.new("L", (SZ, SZ), 105)
        else:
            base_c, base_n, base_r = conc_t.copy(), conc_n.copy(), conc_r.copy()

        # Subtle architectural tint over the real photographic wall scan
        c_arr = np.asarray(base_c, dtype=np.float32)
        tint = np.array(cfg["tint"], dtype=np.float32) / 255.0
        # Blend photographic luminance/color with architectural target tint
        c_arr = np.clip(c_arr * (0.45 + 0.55 * tint) * (0.95 if cfg["wall"] != "metal" else 0.72), 0, 255).astype(np.uint8)
        albedo = Image.fromarray(c_arr, "RGB")
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = base_r.copy()
        height = np.full((SZ, SZ), 0.78, dtype=np.float32)

        ad = ImageDraw.Draw(albedo)
        ed = ImageDraw.Draw(emit)
        rd = ImageDraw.Draw(rough)

        full = cfg["full"]
        frame = cfg["frame"]
        glass_c = cfg["glass"]
        lit_palettes = [
            (255, 224, 174),
            (255, 240, 206),
            (212, 232, 255),
            (255, 204, 146),
            (238, 244, 255),
        ]

        for fy in range(8):
            sy = fy * CELL
            if full:
                # Spandrel floor band
                ad.rectangle([0, sy, SZ, sy + 18], fill=frame)
                ad.rectangle([0, sy + 16, SZ, sy + 19], fill=(12, 16, 22))
                rd.rectangle([0, sy, SZ, sy + 18], fill=115)
                height[sy : sy + 18, :] = 0.88

            for fx in range(8):
                ox = 6 if full else (28 if cfg.get("lintel") else 18)
                oy = 20 if full else 26
                wx = fx * CELL + ox
                wy = sy + oy
                ww = CELL - ox * 2
                wh = CELL - (24 if full else 42)

                # Deep recessed window surround (real AO shadow)
                ad.rectangle([wx - 4, wy - 4, wx + ww + 4, wy + wh + 4], fill=(18, 22, 26))
                height[wy : wy + wh, wx : wx + ww] = 0.16

                # Glass pane (dark reflective architectural glazing in DAYTIME — never neon yellow!)
                var = int(rng.integers(-6, 8))
                gcol = tuple(int(np.clip(c + var, 10, 95)) for c in glass_c)
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=gcol)
                # Subtle sky-gradient sheen on glass + occasional half-drawn Venetian blinds
                for row_i in range(0, wh, 4):
                    t = row_i / max(1, wh)
                    sh = int(14 * (1.0 - t))
                    ad.line([(wx, wy + row_i), (wx + ww, wy + row_i)], fill=(min(255, gcol[0] + sh), min(255, gcol[1] + sh + 4), min(255, gcol[2] + sh + 8)))
                if rng.random() < 0.35:
                    bh = int(wh * (0.22 + rng.random() * 0.38))
                    ad.rectangle([wx + 2, wy + 2, wx + ww - 2, wy + bh], fill=(min(255, gcol[0] + 24), min(255, gcol[1] + 24), min(255, gcol[2] + 20)))

                # Mirror-smooth glass roughness (0.06..0.11 -> reflects real HDRI sky & city!)
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=int(rng.integers(14, 28)))

                # Nighttime emissive interior (ONLY lit via emissiveMap — zero daytime sticker artifact!)
                if rng.random() < cfg["lit_p"]:
                    lc = lit_palettes[int(rng.integers(0, len(lit_palettes)))]
                    br = 0.55 + float(rng.random()) * 0.45
                    for row_i in range(0, wh, 2):
                        t = row_i / max(1, wh)
                        fall = (1.0 - 0.55 * (t ** 1.4)) * br
                        rc = (int(lc[0] * fall), int(lc[1] * fall), int(lc[2] * fall))
                        ed.line([(wx, wy + row_i), (wx + ww, wy + row_i)], fill=rc)
                    # Furniture / partition silhouettes inside lit room
                    for _ in range(3):
                        fw = int(rng.integers(10, 26))
                        fh = int(rng.integers(10, 24))
                        fx0 = wx + int(rng.integers(2, max(3, ww - fw - 2)))
                        ed.rectangle([fx0, wy + wh - fh, fx0 + fw, wy + wh], fill=(12, 10, 8))

                # Crisp mullions & sills
                mx = wx + ww // 2
                ad.rectangle([mx - 2, wy, mx + 2, wy + wh], fill=frame)
                ed.rectangle([mx - 2, wy, mx + 2, wy + wh], fill=(0, 0, 0))
                rd.rectangle([mx - 2, wy, mx + 2, wy + wh], fill=135)
                height[wy : wy + wh, mx - 2 : mx + 2] = 0.72

                if not full:
                    # Stone/brick sill
                    sill_c = frame if cfg.get("lintel") else (158, 150, 138)
                    ad.rectangle([wx - 6, wy + wh + 1, wx + ww + 6, wy + wh + 9], fill=sill_c)
                    height[wy + wh + 1 : wy + wh + 9, max(0, wx - 6) : min(SZ, wx + ww + 6)] = 0.94
                if cfg.get("lintel"):
                    ad.rectangle([wx - 6, wy - 12, wx + ww + 6, wy - 2], fill=frame)
                    height[max(0, wy - 12) : wy - 2, max(0, wx - 6) : min(SZ, wx + ww + 6)] = 0.94
                if cfg.get("arch"):
                    ad.arc([wx - 2, wy - 12, wx + ww + 2, wy + 14], 180, 360, fill=(92, 42, 30), width=6)

            if cfg["balcony"]:
                by = sy + CELL - 18
                # Frosted condo glass balcony railing + concrete slab edge
                ad.rectangle([0, by - 22, SZ, by], fill=(42, 62, 78))
                ad.line([(0, by - 22), (SZ, by - 22)], fill=(170, 190, 208), width=3)
                ad.rectangle([0, by, SZ, by + 12], fill=(78, 84, 92))
                ad.rectangle([0, by + 12, SZ, by + 16], fill=(16, 18, 22))
                ed.rectangle([0, by, SZ, by + 16], fill=(0, 0, 0))
                rd.rectangle([0, by - 22, SZ, by], fill=32)
                rd.rectangle([0, by, SZ, by + 16], fill=165)
                height[by : by + 12, :] = 0.96

        arch_n = height_to_normal(gaussian_filter(height, sigma=0.8), strength=3.6)
        final_n = blend_normal_maps(arch_n, base_n, detail_weight=0.45 if not full else 0.18)

        save_webp(albedo, f"facade_{name}_diff.webp", quality=85)
        save_webp(emit, f"facade_{name}_emit.webp", quality=80)
        save_webp(final_n, f"facade_{name}_norm.webp", quality=86)
        save_webp(rough, f"facade_{name}_rough.webp", quality=82)
        print(f"   ✓ facade_{name} (diff/emit/norm/rough)")

    # --- 6 UNMISTAKABLE SIGNATURE TORONTO SKYSCRAPER FACADES ---
    # 1. Royal Bank Plaza (200 Bay St): 24-karat liquid gold serrated triangular-pleated glass!
    def bake_rbp_gold():
        albedo = Image.new("RGB", (SZ, SZ), (168, 126, 36))
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 18)
        height = np.full((SZ, SZ), 0.5, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(200)
        # Sawtooth vertical gold facets (alternating bright champagne gold & deep burnished amber)
        for fx in range(16):
            x0 = fx * (SZ // 16)
            w_half = SZ // 32
            ad.rectangle([x0, 0, x0 + w_half, SZ], fill=(214, 168, 56))
            ad.rectangle([x0 + w_half, 0, x0 + w_half * 2, SZ], fill=(138, 98, 28))
            # Triangular prism ridge height for authentic serrated gold reflections!
            for lx in range(w_half):
                t = lx / max(1, w_half - 1)
                height[:, x0 + lx] = 0.25 + 0.70 * t
                height[:, x0 + w_half + lx] = 0.95 - 0.70 * t
        for fy in range(8):
            sy = fy * CELL
            # Metallic bronze spandrel band
            ad.rectangle([0, sy, SZ, sy + 18], fill=(92, 66, 22))
            rd.rectangle([0, sy, SZ, sy + 18], fill=72)
            height[sy : sy + 18, :] = 0.92
            for fx in range(8):
                if rng.random() < 0.38:
                    wx = fx * CELL + 8
                    wy = sy + 22
                    ed.rectangle([wx, wy, wx + CELL - 16, wy + CELL - 28], fill=(255, 222, 138))
        norm = height_to_normal(gaussian_filter(height, sigma=0.7), strength=4.2)
        save_webp(albedo, "facade_rbp_gold_diff.webp", quality=86)
        save_webp(emit, "facade_rbp_gold_emit.webp", quality=80)
        save_webp(norm, "facade_rbp_gold_norm.webp", quality=88)
        save_webp(rough, "facade_rbp_gold_rough.webp", quality=82)
        print("   ✓ facade_rbp_gold (Royal Bank Plaza 24k gold sawtooth glass)")

    # 2. TD Centre (Mies van der Rohe): Matte jet-black exposed steel I-beam vertical ribs & bronze glass!
    def bake_td_black():
        albedo = Image.new("RGB", (SZ, SZ), (16, 18, 22))
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 175)
        height = np.full((SZ, SZ), 0.70, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(100)
        for fy in range(8):
            sy = fy * CELL
            ad.rectangle([0, sy, SZ, sy + 22], fill=(18, 20, 24))
            rd.rectangle([0, sy, SZ, sy + 22], fill=168)
            height[sy : sy + 22, :] = 0.85
            for fx in range(8):
                wx = fx * CELL + 10
                wy = sy + 24
                ww = CELL - 20
                wh = CELL - 28
                # Bronze-smoked dark Mies glazing
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(26, 24, 22))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=20)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                if rng.random() < 0.34:
                    lc = (255, 232, 184) if rng.random() < 0.7 else (220, 236, 255)
                    ed.rectangle([wx + 2, wy + 2, wx + ww - 2, wy + wh - 2], fill=lc)
        # Signature protruding vertical matte-black steel I-beam mullions!
        for mx in range(0, SZ, CELL // 2):
            ad.rectangle([mx, 0, mx + 10, SZ], fill=(12, 13, 16))
            ad.line([(mx + 1, 0), (mx + 1, SZ)], fill=(48, 52, 58), width=2)
            ed.rectangle([mx, 0, mx + 10, SZ], fill=(0, 0, 0))
            rd.rectangle([mx, 0, mx + 10, SZ], fill=155)
            height[:, mx : min(SZ, mx + 10)] = 0.98
        norm = height_to_normal(gaussian_filter(height, sigma=0.7), strength=4.0)
        save_webp(albedo, "facade_td_black_diff.webp", quality=86)
        save_webp(emit, "facade_td_black_emit.webp", quality=80)
        save_webp(norm, "facade_td_black_norm.webp", quality=88)
        save_webp(rough, "facade_td_black_rough.webp", quality=82)
        print("   ✓ facade_td_black (TD Centre Mies van der Rohe black steel)")

    # 3. First Canadian Place (100 King St W, 292m): Brilliant white marble vertical piers & ribbon glass!
    def bake_fcp_marble():
        albedo = Image.new("RGB", (SZ, SZ), (232, 235, 238))
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 125)
        height = np.full((SZ, SZ), 0.88, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(292)
        # Subtle Carrara/fritted-white marble horizontal panel seams
        for fy in range(8):
            sy = fy * CELL
            ad.rectangle([0, sy, SZ, sy + 28], fill=(238, 241, 245))
            ad.line([(0, sy + 28), (SZ, sy + 28)], fill=(158, 165, 174), width=2)
            for fx in range(8):
                wx = fx * CELL + 18
                wy = sy + 32
                ww = CELL - 36
                wh = CELL - 42
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(24, 38, 52))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=18)
                height[wy : wy + wh, wx : wx + ww] = 0.16
                if rng.random() < 0.36:
                    ed.rectangle([wx + 2, wy + 2, wx + ww - 2, wy + wh - 2], fill=(235, 242, 255))
        # Crisp bright white vertical marble piers
        for fx in range(8):
            px = fx * CELL
            ad.rectangle([px, 0, px + 16, SZ], fill=(244, 246, 249))
            ad.rectangle([px + CELL - 16, 0, px + CELL, SZ], fill=(236, 239, 243))
            height[:, px : px + 16] = 0.96
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.4), stone_n, 0.22)
        save_webp(albedo, "facade_fcp_marble_diff.webp", quality=86)
        save_webp(emit, "facade_fcp_marble_emit.webp", quality=80)
        save_webp(norm, "facade_fcp_marble_norm.webp", quality=88)
        save_webp(rough, "facade_fcp_marble_rough.webp", quality=82)
        print("   ✓ facade_fcp_marble (First Canadian Place white marble)")

    # 4. Scotia Plaza (40 King St W, 275m): Polished deep red Napoleon granite piers!
    def bake_scotia_red():
        s_arr = np.asarray(stone_t, dtype=np.float32)
        red_tint = np.array([1.05, 0.44, 0.38], dtype=np.float32)
        albedo = Image.fromarray(np.clip(s_arr * red_tint, 0, 255).astype(np.uint8), "RGB")
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 108)  # polished granite!
        height = np.full((SZ, SZ), 0.88, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(275)
        for fy in range(8):
            sy = fy * CELL
            ad.rectangle([0, sy, SZ, sy + 24], fill=(142, 54, 46))
            ad.line([(0, sy + 24), (SZ, sy + 24)], fill=(78, 28, 24), width=3)
            for fx in range(8):
                wx = fx * CELL + 16
                wy = sy + 28
                ww = CELL - 32
                wh = CELL - 38
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(22, 26, 34))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=18)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                if rng.random() < 0.38:
                    ed.rectangle([wx + 2, wy + 2, wx + ww - 2, wy + wh - 2], fill=(255, 224, 178))
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.6), stone_n, 0.35)
        save_webp(albedo, "facade_scotia_red_diff.webp", quality=86)
        save_webp(emit, "facade_scotia_red_emit.webp", quality=80)
        save_webp(norm, "facade_scotia_red_norm.webp", quality=88)
        save_webp(rough, "facade_scotia_red_rough.webp", quality=82)
        print("   ✓ facade_scotia_red (Scotia Plaza red Napoleon granite)")

    # 5. CIBC Square (81 & 141 Bay St): Giant diagonal diamond-lattice glass facets!
    def bake_cibc_diagrid():
        albedo = Image.new("RGB", (SZ, SZ), (32, 62, 84))
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 16)
        height = np.full((SZ, SZ), 0.35, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(81)
        # Subtle reflective teal-blue glass grid underneath
        for fy in range(8):
            sy = fy * CELL
            ad.line([(0, sy), (SZ, sy)], fill=(58, 86, 108), width=4)
            for fx in range(8):
                if rng.random() < 0.34:
                    ed.rectangle([fx * CELL + 6, sy + 12, (fx + 1) * CELL - 6, sy + CELL - 8], fill=(216, 238, 255))
        # Iconic giant diagonal diamond steel ribs (2x2 giant diamonds per 32x28m tile!)
        step = SZ // 2
        for ox in range(-SZ, SZ * 2, step):
            ad.line([(ox, 0), (ox + SZ, SZ)], fill=(196, 214, 228), width=14)
            ad.line([(ox + SZ, 0), (ox, SZ)], fill=(196, 214, 228), width=14)
            ed.line([(ox, 0), (ox + SZ, SZ)], fill=(0, 0, 0), width=14)
            ed.line([(ox + SZ, 0), (ox, SZ)], fill=(0, 0, 0), width=14)
            rd.line([(ox, 0), (ox + SZ, SZ)], fill=125, width=14)
            rd.line([(ox + SZ, 0), (ox, SZ)], fill=125, width=14)
        # Faceted diamond height modulation
        yy, xx = np.mgrid[0:SZ, 0:SZ].astype(np.float32)
        d1 = np.abs(((xx + yy) % step) - step * 0.5) / (step * 0.5)
        d2 = np.abs(((xx - yy) % step) - step * 0.5) / (step * 0.5)
        height = 0.25 + 0.65 * np.maximum(1.0 - d1 * 6.0, 1.0 - d2 * 6.0).clip(0, 1)
        norm = height_to_normal(gaussian_filter(height, sigma=1.0), strength=4.2)
        save_webp(albedo, "facade_cibc_diagrid_diff.webp", quality=86)
        save_webp(emit, "facade_cibc_diagrid_emit.webp", quality=80)
        save_webp(norm, "facade_cibc_diagrid_norm.webp", quality=88)
        save_webp(rough, "facade_cibc_diagrid_rough.webp", quality=82)
        print("   ✓ facade_cibc_diagrid (CIBC Square diamond glass diagrid)")

    # 6. CBC Broadcast Centre (250 Front St W): Postmodern red structural steel grid over cream precast!
    def bake_cbc_red():
        albedo = Image.new("RGB", (SZ, SZ), (218, 206, 186))
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 195)
        height = np.full((SZ, SZ), 0.72, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(250)
        for fy in range(8):
            sy = fy * CELL
            for fx in range(8):
                wx = fx * CELL + 18
                wy = sy + 20
                ww = CELL - 36
                wh = CELL - 36
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(24, 32, 42))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=20)
                height[wy : wy + wh, wx : wx + ww] = 0.16
                if rng.random() < 0.42:
                    ed.rectangle([wx + 2, wy + 2, wx + ww - 2, wy + wh - 2], fill=(255, 234, 192))
            # Iconic bold crimson CBC exterior steel grid beams!
            ad.rectangle([0, sy, SZ, sy + 14], fill=(168, 32, 34))
            rd.rectangle([0, sy, SZ, sy + 14], fill=110)
            height[sy : sy + 14, :] = 0.96
        for fx in range(8):
            px = fx * CELL
            ad.rectangle([px, 0, px + 14, SZ], fill=(168, 32, 34))
            rd.rectangle([px, 0, px + 14, SZ], fill=110)
            height[:, px : px + 14] = 0.96
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.6), conc_n, 0.25)
        save_webp(albedo, "facade_cbc_red_diff.webp", quality=86)
        save_webp(emit, "facade_cbc_red_emit.webp", quality=80)
        save_webp(norm, "facade_cbc_red_norm.webp", quality=88)
        save_webp(rough, "facade_cbc_red_rough.webp", quality=82)
        print("   ✓ facade_cbc_red (CBC Broadcast Centre crimson structural grid)")

    # 7. Citywide Toronto Yellow-Buff Brick (1880s-1910s Don Valley buff brick + red brick quoins + arched sandstone hoods)
    def bake_toronto_buff():
        b_arr = np.asarray(brick_t, dtype=np.float32)
        # Shift red brick luminance into authentic Toronto Don Valley warm golden-buff ochre
        lum = 0.299 * b_arr[..., 0] + 0.587 * b_arr[..., 1] + 0.114 * b_arr[..., 2]
        buff = np.stack([
            np.clip(lum * 1.48 + 42, 60, 232),
            np.clip(lum * 1.30 + 28, 50, 208),
            np.clip(lum * 0.92 + 12, 32, 162),
        ], axis=-1).astype(np.uint8)
        albedo = Image.fromarray(buff)
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 215)
        height = np.full((SZ, SZ), 0.78, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(1885)
        # Signature Toronto red-brick decorative corner quoins & belt courses
        for fy in range(8):
            sy = fy * CELL
            ad.rectangle([0, sy, SZ, sy + 7], fill=(142, 66, 52))
            height[sy : sy + 7, :] = 0.88
            if fy % 2 == 0:
                ad.rectangle([0, sy + 7, 20, sy + CELL], fill=(138, 60, 48))
                ad.rectangle([SZ - 20, sy + 7, SZ, sy + CELL], fill=(138, 60, 48))
            for fx in range(8):
                wx = fx * CELL + 24
                wy = sy + 24
                ww = CELL - 48
                wh = CELL - 38
                # Credit Valley sandstone arched window hood + stone sill
                ad.pieslice([wx - 5, wy - 14, wx + ww + 5, wy + 22], 180, 360, fill=(168, 134, 110))
                ad.rectangle([wx - 6, wy + wh, wx + ww + 6, wy + wh + 9], fill=(186, 174, 152))
                height[wy + wh : wy + wh + 9, wx - 6 : wx + ww + 6] = 0.94
                # Recessed Victorian dark wood sash window
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(18, 24, 32))
                ad.pieslice([wx, wy - 8, wx + ww, wy + 18], 180, 360, fill=(18, 24, 32))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=24)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                # White/cream sash muntins
                ad.line([(wx + ww // 2, wy), (wx + ww // 2, wy + wh)], fill=(215, 208, 194), width=3)
                ad.line([(wx, wy + wh // 2), (wx + ww, wy + wh // 2)], fill=(215, 208, 194), width=3)
                if rng.random() < 0.44:
                    ed.rectangle([wx + 3, wy + 3, wx + ww - 3, wy + wh - 3], fill=(255, 202, 126))
                    ed.line([(wx + ww // 2, wy), (wx + ww // 2, wy + wh)], fill=(0, 0, 0), width=3)
                    ed.line([(wx, wy + wh // 2), (wx + ww, wy + wh // 2)], fill=(0, 0, 0), width=3)
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.6), brick_n, 0.35)
        save_webp(albedo, "facade_toronto_buff_diff.webp", quality=86)
        save_webp(emit, "facade_toronto_buff_emit.webp", quality=80)
        save_webp(norm, "facade_toronto_buff_norm.webp", quality=88)
        save_webp(rough, "facade_toronto_buff_rough.webp", quality=82)
        print("   ✓ facade_toronto_buff (1880s Don Valley Toronto yellow-buff brick)")

    # 8. Contemporary King West / Distillery Terracotta & Charcoal Steel Loft Mid-Rise
    def bake_modern_terracotta():
        b_arr = np.asarray(brick_t, dtype=np.float32)
        terra = np.clip(b_arr * np.array([1.14, 0.88, 0.72]), 0, 255).astype(np.uint8)
        albedo = Image.fromarray(terra)
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 196)
        height = np.full((SZ, SZ), 0.82, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(101)
        for fy in range(8):
            sy = fy * CELL
            ad.rectangle([0, sy, SZ, sy + 12], fill=(42, 44, 48))
            height[sy : sy + 12, :] = 0.90
            for fx in range(8):
                wx = fx * CELL + 14
                wy = sy + 16
                ww = CELL - 28
                wh = CELL - 24
                ad.rectangle([wx - 3, wy - 3, wx + ww + 3, wy + wh + 3], fill=(28, 30, 34))
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(20, 28, 36))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=18)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                # Industrial black steel loft muntins (3x2 grid)
                for mx in (wx + ww // 3, wx + (2 * ww) // 3):
                    ad.line([(mx, wy), (mx, wy + wh)], fill=(28, 30, 34), width=3)
                ad.line([(wx, wy + wh // 2), (wx + ww, wy + wh // 2)], fill=(28, 30, 34), width=3)
                if rng.random() < 0.46:
                    ed.rectangle([wx + 2, wy + 2, wx + ww - 2, wy + wh - 2], fill=(255, 214, 150))
                    for mx in (wx + ww // 3, wx + (2 * ww) // 3):
                        ed.line([(mx, wy), (mx, wy + wh)], fill=(0, 0, 0), width=3)
                    ed.line([(wx, wy + wh // 2), (wx + ww, wy + wh // 2)], fill=(0, 0, 0), width=3)
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.4), brick_n, 0.30)
        save_webp(albedo, "facade_modern_terracotta_diff.webp", quality=86)
        save_webp(emit, "facade_modern_terracotta_emit.webp", quality=80)
        save_webp(norm, "facade_modern_terracotta_norm.webp", quality=88)
        save_webp(rough, "facade_modern_terracotta_rough.webp", quality=82)
        print("   ✓ facade_modern_terracotta (King West / Distillery modern brick loft)")

    # 9. Signature Toronto Frosted-Balcony Glass Condo Tower (CityPlace / Harbourfront / King West)
    def bake_harbour_condo():
        albedo = Image.new("RGB", (SZ, SZ), (34, 58, 72))
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 16)
        height = np.full((SZ, SZ), 0.22, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(2024)
        for fy in range(8):
            sy = fy * CELL
            # Crisp white concrete balcony slab edge
            ad.rectangle([0, sy, SZ, sy + 16], fill=(224, 228, 232))
            rd.rectangle([0, sy, SZ, sy + 16], fill=175)
            height[sy : sy + 16, :] = 0.96
            # Frosted semi-translucent Toronto glass balcony guardrail (lower 42% of floor)
            by0 = sy + CELL - 46
            ad.rectangle([0, by0, SZ, sy + CELL], fill=(142, 178, 192))
            ad.line([(0, by0), (SZ, by0)], fill=(214, 224, 232), width=3)
            rd.rectangle([0, by0, SZ, sy + CELL], fill=54)
            height[by0 : sy + CELL, :] = 0.72
            for fx in range(8):
                px = fx * CELL
                # Balcony divider frosted privacy screen
                ad.rectangle([px, sy + 16, px + 8, sy + CELL], fill=(182, 194, 204))
                height[sy + 16 : sy + CELL, px : px + 8] = 0.82
                if rng.random() < 0.42:
                    warm = (255, 222, 168) if rng.random() < 0.72 else (210, 234, 255)
                    ed.rectangle([px + 10, sy + 18, px + CELL - 4, by0 - 2], fill=warm)
                    # Soft diffused glow behind frosted balcony glass
                    ed.rectangle([px + 10, by0 + 2, px + CELL - 4, sy + CELL - 2], fill=(warm[0] // 3, warm[1] // 3, warm[2] // 3))
        norm = height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.4)
        save_webp(albedo, "facade_harbour_condo_diff.webp", quality=86)
        save_webp(emit, "facade_harbour_condo_emit.webp", quality=80)
        save_webp(norm, "facade_harbour_condo_norm.webp", quality=88)
        save_webp(rough, "facade_harbour_condo_rough.webp", quality=82)
        print("   ✓ facade_harbour_condo (Toronto frosted-balcony glass condo)")

    # 10. Bespoke Historic Landmark PBR Facades (Gooderham Flatiron, St. Lawrence Market, St. Lawrence Hall, Royal Alex)
    def bake_historic_landmarks():
        # A. Gooderham Flatiron (1892) — Deep pressed Toronto red brick + Romanesque arched stone voussoirs
        b_arr = np.asarray(brick_t, dtype=np.float32)
        g_col = np.clip(b_arr * np.array([1.06, 0.68, 0.56]), 0, 255).astype(np.uint8)
        albedo = Image.fromarray(g_col)
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 205)
        height = np.full((SZ, SZ), 0.80, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng = np.random.default_rng(1892)
        for fy in range(8):
            sy = fy * CELL
            # Sandstone stringcourse belt between floors
            ad.rectangle([0, sy, SZ, sy + 10], fill=(184, 166, 144))
            height[sy : sy + 10, :] = 0.94
            for fx in range(8):
                wx, wy, ww, wh = fx * CELL + 20, sy + 24, CELL - 40, CELL - 38
                ad.pieslice([wx - 6, wy - 14, wx + ww + 6, wy + 24], 180, 360, fill=(176, 156, 134))
                ad.rectangle([wx - 6, wy + wh, wx + ww + 6, wy + wh + 9], fill=(182, 164, 142))
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(16, 20, 26))
                ad.pieslice([wx, wy - 8, wx + ww, wy + 18], 180, 360, fill=(16, 20, 26))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=20)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                ad.line([(wx + ww // 2, wy), (wx + ww // 2, wy + wh)], fill=(214, 206, 192), width=3)
                if rng.random() < 0.50:
                    ed.rectangle([wx + 3, wy + 3, wx + ww - 3, wy + wh - 3], fill=(255, 204, 128))
                    ed.line([(wx + ww // 2, wy), (wx + ww // 2, wy + wh)], fill=(0, 0, 0), width=3)
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.8), brick_n, 0.38)
        save_webp(albedo, "facade_gooderham_diff.webp", quality=86)
        save_webp(emit, "facade_gooderham_emit.webp", quality=80)
        save_webp(norm, "facade_gooderham_norm.webp", quality=88)
        save_webp(rough, "facade_gooderham_rough.webp", quality=82)

        # B. St. Lawrence Market South (1904) — Grand Romanesque red-brick & Indiana limestone arched market bays
        m_col = np.clip(b_arr * np.array([1.10, 0.74, 0.62]), 0, 255).astype(np.uint8)
        albedo = Image.fromarray(m_col)
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 200)
        height = np.full((SZ, SZ), 0.80, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        # 4 rows x 6 bays per 32x28m tile = authentic 7m grand arched market-hall bays!
        ROW_H = SZ // 4
        BAY_W = SZ // 6
        for fy in range(4):
            sy = fy * ROW_H
            ad.rectangle([0, sy, SZ, sy + 14], fill=(204, 194, 174))
            height[sy : sy + 14, :] = 0.96
            for fx in range(6):
                bx = fx * BAY_W
                ad.rectangle([bx, sy + 14, bx + 16, sy + ROW_H], fill=(198, 188, 168))
                height[sy + 14 : sy + ROW_H, bx : bx + 16] = 0.94
                wx, wy, ww, wh = bx + 24, sy + 44, BAY_W - 44, ROW_H - 64
                ad.pieslice([wx - 6, wy - 28, wx + ww + 6, wy + 34], 180, 360, fill=(210, 200, 180))
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(20, 24, 30))
                ad.pieslice([wx, wy - 20, wx + ww, wy + 28], 180, 360, fill=(20, 24, 30))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=20)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                ed.rectangle([wx + 3, wy + 3, wx + ww - 3, wy + wh - 3], fill=(255, 206, 132))
                ed.pieslice([wx + 3, wy - 18, wx + ww - 3, wy + 26], 180, 360, fill=(255, 206, 132))
                for k in range(1, 3):
                    mx = wx + (ww * k) // 3
                    ad.line([(mx, wy - 12), (mx, wy + wh)], fill=(220, 214, 204), width=3)
                    ed.line([(mx, wy - 12), (mx, wy + wh)], fill=(0, 0, 0), width=3)
                for k in range(1, 4):
                    my = wy + (wh * k) // 4
                    ad.line([(wx, my), (wx + ww, my)], fill=(220, 214, 204), width=3)
                    ed.line([(wx, my), (wx + ww, my)], fill=(0, 0, 0), width=3)
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.6), brick_n, 0.32)
        save_webp(albedo, "facade_st_lawrence_market_diff.webp", quality=86)
        save_webp(emit, "facade_st_lawrence_market_emit.webp", quality=80)
        save_webp(norm, "facade_st_lawrence_market_norm.webp", quality=88)
        save_webp(rough, "facade_st_lawrence_market_rough.webp", quality=82)

        # C. St. Lawrence Hall (1850), Beardmore Bldg (1872) & Royal Alex (1907) — True 3.5m Classical Stone Storeys!
        s_arr = np.asarray(stone_t, dtype=np.float32)
        h_col = np.clip(s_arr * np.array([1.10, 1.04, 0.90]), 0, 255).astype(np.uint8)
        albedo = Image.fromarray(h_col)
        emit = Image.new("RGB", (SZ, SZ), (0, 0, 0))
        rough = Image.new("L", (SZ, SZ), 192)
        height = np.full((SZ, SZ), 0.78, dtype=np.float32)
        ad, ed, rd = ImageDraw.Draw(albedo), ImageDraw.Draw(emit), ImageDraw.Draw(rough)
        rng_h = np.random.default_rng(1850)
        for fy in range(8):
            sy = fy * CELL
            ad.rectangle([0, sy, SZ, sy + 10], fill=(214, 204, 184))
            height[sy : sy + 10, :] = 0.96
            for fx in range(8):
                bx = fx * CELL
                # Fluted classical stone pilaster between bays
                ad.rectangle([bx, sy + 10, bx + 14, sy + CELL], fill=(218, 210, 190))
                ad.line([(bx + 4, sy + 12), (bx + 4, sy + CELL - 2)], fill=(176, 168, 148), width=2)
                ad.line([(bx + 9, sy + 12), (bx + 9, sy + CELL - 2)], fill=(176, 168, 148), width=2)
                height[sy + 10 : sy + CELL, bx : bx + 14] = 0.94
                wx, wy, ww, wh = bx + 24, sy + 26, CELL - 42, CELL - 38
                # Carved triangular stone pediment hood over arched sash window
                ad.polygon([(wx - 6, wy - 4), (wx + ww // 2, wy - 16), (wx + ww + 6, wy - 4)], fill=(226, 218, 198))
                ad.rectangle([wx - 4, wy + wh, wx + ww + 4, wy + wh + 7], fill=(212, 202, 182))
                ad.rectangle([wx, wy, wx + ww, wy + wh], fill=(18, 22, 28))
                ad.pieslice([wx, wy - 8, wx + ww, wy + 18], 180, 360, fill=(18, 22, 28))
                rd.rectangle([wx, wy, wx + ww, wy + wh], fill=18)
                height[wy : wy + wh, wx : wx + ww] = 0.14
                ad.line([(wx + ww // 2, wy - 4), (wx + ww // 2, wy + wh)], fill=(216, 210, 196), width=3)
                ad.line([(wx, wy + wh // 2), (wx + ww, wy + wh // 2)], fill=(216, 210, 196), width=2)
                if rng_h.random() < 0.48:
                    ed.rectangle([wx + 3, wy + 3, wx + ww - 3, wy + wh - 3], fill=(255, 214, 142))
                    ed.line([(wx + ww // 2, wy - 4), (wx + ww // 2, wy + wh)], fill=(0, 0, 0), width=3)
                    ed.line([(wx, wy + wh // 2), (wx + ww, wy + wh // 2)], fill=(0, 0, 0), width=2)
        norm = blend_normal_maps(height_to_normal(gaussian_filter(height, sigma=0.7), strength=3.6), stone_n, 0.30)
        save_webp(albedo, "facade_st_lawrence_hall_diff.webp", quality=86)
        save_webp(emit, "facade_st_lawrence_hall_emit.webp", quality=80)
        save_webp(norm, "facade_st_lawrence_hall_norm.webp", quality=88)
        save_webp(rough, "facade_st_lawrence_hall_rough.webp", quality=82)
        print("   ✓ facade_gooderham, facade_st_lawrence_market, facade_st_lawrence_hall (Old Toronto landmarks)")

    bake_rbp_gold()
    bake_td_black()
    bake_fcp_marble()
    bake_scotia_red()
    bake_cibc_diagrid()
    bake_cbc_red()
    bake_toronto_buff()
    bake_modern_terracotta()
    bake_harbour_condo()
    bake_historic_landmarks()

    # --- PHOTOREALISTIC 4K TORONTO DISTRICT STREETFRONT PBR ATLASES ---
    shop_font = None
    shop_font_sm = None
    try:
        from PIL import ImageFont
        for fp in ("/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"):
            if Path(fp).exists():
                shop_font = ImageFont.truetype(fp, 20)
                shop_font_sm = ImageFont.truetype(fp, 17)
                break
    except Exception:
        shop_font = None

    def bake_district_storefront(out_prefix: str, shops: list, style_mode: str = "standard", sw: int = 4096, sh: int = 320):
        nbays = len(shops)
        bay = sw // nbays
        s_brick = bases["brick"][0].resize((512, 512), Image.Resampling.LANCZOS).crop((0, 0, 512, sh))
        s_stone = bases["stone"][0].resize((512, 512), Image.Resampling.LANCZOS).crop((0, 0, 512, sh))
        s_albedo = Image.new("RGB", (sw, sh), (42, 38, 34))
        s_emit = Image.new("RGB", (sw, sh), (0, 0, 0))
        s_rough = Image.new("L", (sw, sh), 208)
        s_height = np.full((sh, sw), 0.78, dtype=np.float32)

        for bx in range(0, sw, 512):
            tile = s_stone if (style_mode == "stlawrence" and (bx // 512) % 3 == 0) else (s_brick if (bx // 512) % 2 == 0 else s_stone)
            s_albedo.paste(tile, (bx, 0))
        sa_d, se_d, sr_d = ImageDraw.Draw(s_albedo), ImageDraw.Draw(s_emit), ImageDraw.Draw(s_rough)

        for bi, item in enumerate(shops):
            label, fascia, fg, awning = item[:4]
            neon = item[4] if len(item) > 4 else None
            x0 = bi * bay
            # Pier style: fluted cast-iron columns for Old St. Lawrence, painted heritage brick for King/Queen West
            pier_col = (28, 32, 36) if style_mode == "stlawrence" else (40, 36, 36)
            sa_d.rectangle([x0, 0, x0 + 18, sh], fill=pier_col)
            if style_mode == "stlawrence":
                # Fluted cast-iron vertical grooves & classical capital
                for fl in (x0 + 4, x0 + 9, x0 + 14):
                    sa_d.line([(fl, 14), (fl, sh - 18)], fill=(58, 64, 72), width=1)
                sa_d.rectangle([x0 - 2, 10, x0 + 20, 24], fill=(64, 68, 74))
            s_height[:, x0 : x0 + 18] = 0.96

            # Projecting Victorian cornice & signboard fascia
            sa_d.rectangle([x0 + 18, 0, x0 + bay, 14], fill=(32, 30, 30))
            sa_d.rectangle([x0 + 20, 14, x0 + bay - 4, 68], fill=fascia)
            sa_d.rectangle([x0 + 24, 18, x0 + bay - 8, 64], outline=fg, width=2)
            se_d.rectangle([x0 + 26, 20, x0 + bay - 10, 62], fill=(fascia[0] // 2, fascia[1] // 2, fascia[2] // 2))
            fnt = shop_font_sm if len(label) > 16 else shop_font
            sa_d.text((x0 + bay // 2 + 6, 41), label, fill=fg, anchor="mm", font=fnt)
            se_d.text((x0 + bay // 2 + 6, 41), label, fill=fg, anchor="mm", font=fnt)

            # Striped canvas bistro awning with cast-iron cornice shadow
            sa_d.rectangle([x0 + 20, 70, x0 + bay - 4, 106], fill=awning)
            for sx in range(x0 + 26, x0 + bay - 6, 16):
                sa_d.line([(sx, 70), (sx, 106)], fill=(238, 232, 220), width=3)
            sa_d.rectangle([x0 + 20, 106, x0 + bay - 4, 114], fill=(16, 16, 18))
            s_height[70:106, x0 + 20 : x0 + bay - 4] = 0.97

            # Deep recessed reflective plate-glass storefront display window (dark daytime glass, warm bistro/pub night interior!)
            wx0, wy0, wx1, wy1 = x0 + 24, 114, x0 + bay - 10, sh - 34
            sa_d.rectangle([wx0, wy0, wx1, wy1], fill=(18, 24, 30))
            if style_mode == "stlawrence":
                # Arched Victorian transom fanlight above display glass
                sa_d.pieslice([wx0, wy0 - 6, wx1 - 56, wy0 + 46], 180, 360, fill=(28, 34, 42))
            # Subtle sky reflection diagonal streak in daytime
            sa_d.polygon([(wx0 + 10, wy0), (wx0 + 52, wy0), (wx0 + 20, wy1), (wx0, wy1)], fill=(36, 48, 60))
            sr_d.rectangle([wx0, wy0, wx1, wy1], fill=16)
            s_height[wy0:wy1, wx0:wx1] = 0.12

            # Rich warm bistro/pub interior strictly in emissive map (pendant Edison lamps + glowing bar shelves!)
            se_d.rectangle([wx0 + 3, wy0 + 3, wx1 - 3, wy1 - 3], fill=(188, 126, 68))
            se_d.rectangle([wx0 + 3, wy0 + 3, wx1 - 3, wy0 + 42], fill=(252, 206, 132))
            # 3 warm hanging Edison restaurant pendant lamps inside the window
            for lp in (0.22, 0.50, 0.76):
                lx = int(wx0 + (wx1 - wx0 - 52) * lp)
                se_d.line([(lx, wy0), (lx, wy0 + 30)], fill=(30, 20, 12), width=2)
                se_d.ellipse([lx - 9, wy0 + 28, lx + 9, wy0 + 44], fill=(255, 240, 186))
            # Optional Queen West / King West glowing window neon tube bar
            if neon:
                se_d.rectangle([wx0 + 16, wy0 + 58, wx0 + 88, wy0 + 74], outline=neon, width=3)
                sa_d.rectangle([wx0 + 16, wy0 + 58, wx0 + 88, wy0 + 74], outline=neon, width=2)

            # Recessed wooden/iron entrance door + Victorian mullions
            dx0 = wx1 - 54
            sa_d.rectangle([dx0, wy0 + 4, wx1 - 4, sh - 6], fill=(26, 20, 18))
            sa_d.rectangle([dx0 + 8, wy0 + 16, wx1 - 12, sh - 50], fill=(22, 32, 40))
            se_d.rectangle([dx0 + 8, wy0 + 16, wx1 - 12, sh - 50], fill=(238, 178, 102))
            sa_d.rectangle([wx0, wy0, wx1, wy0 + 6], fill=(30, 26, 24))
            sa_d.rectangle([wx0 + (dx0 - wx0) // 2, wy0, wx0 + (dx0 - wx0) // 2 + 5, wy1], fill=(30, 26, 24))
            se_d.rectangle([wx0 + (dx0 - wx0) // 2, wy0, wx0 + (dx0 - wx0) // 2 + 5, wy1], fill=(0, 0, 0))

            # Stone / tiled bulkhead kickplate below window
            sa_d.rectangle([x0 + 20, sh - 34, x0 + bay - 4, sh], fill=(54, 48, 44))
            s_height[sh - 34 : sh, x0 + 20 : x0 + bay - 4] = 0.90

        s_norm = height_to_normal(gaussian_filter(s_height, sigma=0.7), strength=3.4)
        save_webp(s_albedo, f"{out_prefix}_diff.webp", quality=86)
        save_webp(s_emit, f"{out_prefix}_emit.webp", quality=82)
        save_webp(s_norm, f"{out_prefix}_norm.webp", quality=86)
        save_webp(s_rough, f"{out_prefix}_rough.webp", quality=82)
        print(f"   ✓ {out_prefix} ({nbays}-bay {sw}x{sh} Toronto district streetfront)")

    # 1. Citywide Toronto Storefront Atlas (Financial District, Front St W, Yonge)
    bake_district_storefront("storefront_toronto", [
        ("TIM HORTONS",       (112, 22, 26),  (255, 250, 240), (142, 28, 32)),
        ("SHOPPERS DRUG",     (16, 44, 92),   (255, 255, 255), (186, 28, 34)),
        ("PAI - KING WEST",   (44, 18, 16),   (250, 214, 118), (120, 34, 24)),
        ("SECOND CUP CAFE",   (24, 52, 74),   (248, 242, 226), (34, 72, 98)),
        ("LCBO - TORONTO",    (14, 54, 42),   (238, 216, 152), (18, 72, 56)),
        ("ST. LAWRENCE CAFE", (54, 34, 22),   (255, 240, 206), (86, 52, 32)),
        ("BUCA OSTERIA",      (28, 26, 28),   (236, 204, 134), (48, 42, 38)),
        ("QUEEN ST BOOKS",    (36, 28, 52),   (244, 238, 222), (56, 44, 78)),
    ], style_mode="standard", sw=2048, sh=256)

    # 2. King Street West "Restaurant Row" & Entertainment District (16 iconic real Toronto restaurants!)
    bake_district_storefront("storefront_king_west", [
        ("FRED'S NOT HERE",   (96, 20, 24),   (255, 236, 178), (124, 26, 30),  (255, 110, 80)),
        ("KIT KAT BAR GRILL", (22, 58, 36),   (255, 242, 198), (28, 82, 48),   (255, 215, 90)),
        ("HEY LUCY TRATTORIA",(34, 24, 20),   (250, 222, 136), (138, 32, 28),  (255, 160, 70)),
        ("GABBY'S KING WEST", (88, 42, 16),   (255, 244, 212), (118, 54, 20),  (255, 190, 60)),
        ("ELEPHANT & CASTLE", (14, 46, 30),   (246, 224, 156), (18, 66, 42),   (110, 235, 140)),
        ("LA CARNITA PATIO",  (108, 22, 26),  (254, 230, 148), (38, 34, 36),   (255, 90, 120)),
        ("WILBUR MEXICANA",   (12, 68, 56),   (254, 232, 154), (18, 92, 74),   (64, 235, 196)),
        ("PAI - KING WEST",   (46, 20, 18),   (252, 214, 114), (114, 34, 24),  (255, 175, 64)),
        ("KHAO SAN ROAD",     (32, 26, 24),   (248, 216, 126), (92, 32, 24),   (255, 140, 64)),
        ("GUSTO 101 KING W",  (24, 24, 26),   (246, 236, 212), (46, 42, 38),   (255, 210, 130)),
        ("PATRIA TORONTO",    (68, 18, 22),   (248, 222, 152), (96, 24, 28),   (255, 120, 90)),
        ("BARO KING WEST",    (22, 34, 46),   (242, 212, 138), (32, 48, 64),   (255, 180, 90)),
        ("KING TAPS PATIO",   (26, 28, 32),   (250, 214, 110), (42, 46, 52),   (255, 200, 75)),
        ("RODNEY'S OYSTER",   (16, 42, 68),   (238, 244, 252), (22, 62, 98),   (90, 210, 255)),
        ("LEE RESTAURANT",    (28, 20, 24),   (244, 214, 146), (56, 26, 30),   (240, 170, 90)),
        ("BELL LIGHTBOX CAFE",(18, 22, 28),   (255, 255, 255), (196, 72, 24),  (255, 130, 50)),
    ], style_mode="kingwest", sw=4096, sh=320)

    # 3. Old St. Lawrence / Front St E / Market St / King St E (16 real 1850s-1890s Old Town storefronts!)
    bake_district_storefront("storefront_st_lawrence", [
        ("BEARDMORE BLDG 1872",(42, 28, 22),  (242, 218, 152), (62, 38, 28)),
        ("C'EST WHAT BREWPUB", (34, 24, 18),  (252, 212, 124), (88, 34, 22),   (255, 175, 65)),
        ("BINDIA BISTRO",      (78, 22, 26),  (254, 226, 156), (110, 28, 34)),
        ("PADDINGTON'S PUMP",  (20, 48, 34),  (248, 232, 174), (26, 68, 46)),
        ("ST. LAWRENCE MARKET",(112, 24, 26), (255, 244, 212), (144, 30, 32)),
        ("HOTHOUSE CAFE",      (22, 54, 40),  (246, 234, 186), (34, 78, 56)),
        ("BIER MARKT FRONT E", (48, 24, 18),  (250, 218, 134), (96, 36, 24),   (255, 195, 80)),
        ("TOM JONES STEAK",    (42, 16, 18),  (248, 220, 146), (68, 22, 24)),
        ("SCOTLAND YARD PUB",  (18, 38, 58),  (246, 228, 168), (24, 54, 82),   (110, 200, 255)),
        ("OLD SPAGHETTI FACT", (86, 26, 20),  (254, 236, 182), (118, 36, 26)),
        ("LE PAPILLON FRONT",  (28, 38, 54),  (248, 236, 196), (42, 58, 82)),
        ("MARKET ST CATCH",    (16, 48, 62),  (236, 246, 252), (24, 68, 86)),
        ("CAROUSEL BAKERY",    (102, 28, 26), (255, 246, 218), (138, 38, 34)),
        ("BUSTER'S SEA COVE",  (18, 44, 72),  (246, 232, 162), (28, 64, 102)),
        ("KING EDWARD ARCADE", (32, 28, 24),  (246, 218, 144), (52, 44, 36)),
        ("ST. LAWRENCE HALL",  (38, 34, 28),  (248, 226, 162), (62, 54, 44)),
    ], style_mode="stlawrence", sw=4096, sh=320)

    # 4. Queen Street West / Spadina / Chinatown Heritage Strip (16 iconic Toronto music, art & food venues!)
    bake_district_storefront("storefront_queen_west", [
        ("THE REX JAZZ BLUES", (22, 26, 58),  (254, 224, 112), (34, 42, 92),   (90, 190, 255)),
        ("HORSESHOE TAVERN",   (96, 18, 22),  (255, 236, 152), (128, 24, 28),  (255, 90, 90)),
        ("CAMERON HOUSE",      (44, 20, 48),  (252, 216, 146), (68, 28, 74),   (235, 110, 255)),
        ("BLACK BULL PATIO",   (26, 26, 28),  (250, 220, 128), (94, 24, 26),   (255, 180, 70)),
        ("QUEEN MOTHER CAFE",  (24, 52, 44),  (248, 236, 194), (36, 76, 64)),
        ("SONIC BOOM RECORDS", (18, 34, 52),  (254, 216, 78),  (164, 42, 32),  (255, 220, 70)),
        ("299 QUEEN WEST",     (18, 20, 28),  (112, 216, 255), (148, 24, 48),  (70, 210, 255)),
        ("THE RIVOLI QUEEN W", (48, 22, 28),  (252, 228, 174), (78, 32, 42),   (255, 120, 160)),
        ("SWATOW CHINATOWN",   (118, 20, 22), (255, 228, 118), (148, 28, 26),  (255, 100, 70)),
        ("ROL SAN DIM SUM",    (108, 24, 24), (255, 238, 158), (138, 32, 30),  (255, 190, 70)),
        ("KENSINGTON COFFEE",  (46, 32, 22),  (250, 236, 202), (76, 52, 34)),
        ("PETER PAN BISTRO",   (26, 40, 46),  (244, 222, 158), (38, 60, 68)),
        ("STEVE'S MUSIC",      (18, 22, 36),  (255, 196, 68),  (32, 40, 68),   (255, 185, 60)),
        ("CURRY'S ART STORE",  (86, 30, 24),  (252, 244, 226), (118, 42, 32)),
        ("QUEEN ST BOOKS",     (36, 28, 52),  (244, 238, 222), (56, 44, 78)),
        ("OSSINGTON STRIP",    (28, 30, 34),  (244, 218, 154), (52, 54, 62),   (120, 235, 185)),
    ], style_mode="queenwest", sw=4096, sh=320)


def build_foliage_and_bio_maps() -> None:
    """
    Generates:
    1. Alpha-tested deciduous Toronto maple/London-plane multi-leaf cluster card (`foliage_leaf.webp` RGBA)
    2. Subtle human skin micro-pore normal map (`skin_norm.webp`)
    3. Biomechanical Alien Chitin normal + roughness + iridescent albedo (`alien_*.webp`)
    """
    print("[4/5] Generating realistic multi-leaf tree foliage & character micro-PBR maps...")

    # 1. Realistic multi-leaf deciduous foliage cluster (512x512 RGBA) — kills the cartoon green spheres!
    SZ = 512
    leaf_img = Image.new("RGBA", (SZ, SZ), (0, 0, 0, 0))
    ld = ImageDraw.Draw(leaf_img)
    rng = np.random.default_rng(2026)

    # Fine dark woody twigs radiating from center
    cx, cy = SZ // 2, SZ // 2
    for _ in range(9):
        ang = rng.uniform(0, math.tau)
        r_len = rng.uniform(110, 210)
        ld.line([(cx, cy), (cx + math.cos(ang) * r_len, cy + math.sin(ang) * r_len)], fill=(48, 36, 26, 255), width=5)

    # 95 layered serrated leaf shapes with natural sunlit outer tips & deep shaded inner foliage
    for i in range(95):
        dist = rng.uniform(15, 195)
        ang = rng.uniform(0, math.tau)
        lx = cx + math.cos(ang) * dist
        ly = cy + math.sin(ang) * dist
        rot = ang + rng.uniform(-0.7, 0.7)
        lw = rng.uniform(28, 52)
        lh = rng.uniform(18, 34)
        shade = 0.58 + 0.42 * (dist / 200.0) + rng.uniform(-0.08, 0.08)
        r_c = int(np.clip(46 * shade + rng.uniform(-6, 12), 20, 110))
        g_c = int(np.clip(92 * shade + rng.uniform(-8, 16), 42, 148))
        b_c = int(np.clip(38 * shade + rng.uniform(-4, 8), 18, 72))

        # 3-lobed maple-like leaf polygon
        pts_local = [
            (-lw * 0.45, 0),
            (-lw * 0.15, -lh * 0.62),
            (lw * 0.10, -lh * 0.35),
            (lw * 0.55, 0),
            (lw * 0.10, lh * 0.35),
            (-lw * 0.15, lh * 0.62),
        ]
        ca, sa = math.cos(rot), math.sin(rot)
        pts = [(lx + px * ca - py * sa, ly + px * sa + py * ca) for px, py in pts_local]
        ld.polygon(pts, fill=(r_c, g_c, b_c, 255), outline=(max(10, r_c - 18), max(16, g_c - 22), max(10, b_c - 12), 255))
        # Subtle central leaf midrib vein
        ld.line([(lx - lw * 0.35 * ca, ly - lw * 0.35 * sa), (lx + lw * 0.45 * ca, ly + lw * 0.45 * sa)], fill=(min(255, r_c + 18), min(255, g_c + 22), min(255, b_c + 10), 255), width=1)

    save_webp(leaf_img, "foliage_leaf.webp", quality=88)

    # 2. Human skin micro-detail normal map (256x256)
    skin_h = make_fBm(256, seed=101, octaves=5)
    skin_n = height_to_normal(skin_h, strength=0.75)
    save_webp(skin_n, "skin_norm.webp", quality=86)

    # 3. Alien biomechanical chitin normal + roughness + iridescent organic carapace
    ch_base = make_fBm(512, seed=303, octaves=5)
    yy, xx = np.mgrid[0:512, 0:512].astype(np.float32)
    ridges = 0.5 + 0.5 * np.sin(yy * 0.18 + ch_base * 6.5) * np.cos(xx * 0.09 + ch_base * 4.0)
    ch_h = 0.55 * ridges + 0.45 * ch_base
    ch_n = height_to_normal(gaussian_filter(ch_h, sigma=0.7), strength=3.4)
    ch_r = np.clip((0.18 + 0.42 * (1.0 - ridges)) * 255.0, 28, 195).astype(np.uint8)
    ch_col = np.stack(
        [
            np.clip(58 + ridges * 72 + ch_base * 28, 22, 185),
            np.clip(30 + ridges * 34 + ch_base * 18, 14, 110),
            np.clip(78 + ridges * 96 + ch_base * 34, 34, 215),
        ],
        axis=-1,
    ).astype(np.uint8)
    save_webp(Image.fromarray(ch_col, "RGB"), "alien_chitin_diff.webp", quality=86)
    save_webp(ch_n, "alien_chitin_norm.webp", quality=88)
    save_webp(Image.fromarray(ch_r, "L"), "alien_chitin_rough.webp", quality=82)

    # 4. Bright brushed titanium combat-robot armor plate (high-luminance panel lines so robots gleam!)
    ti_sz = 512
    ti_noise = make_fBm(ti_sz, seed=505, octaves=4)
    # Brushed horizontal micro-grain
    brushed = gaussian_filter(ti_noise, sigma=(0.4, 3.5))
    ti_val = np.clip(178.0 + (brushed - 0.5) * 48.0, 120, 232).astype(np.uint8)
    ti_img = Image.fromarray(np.stack([ti_val - 6, ti_val - 2, np.clip(ti_val + 8, 0, 255)], axis=-1), "RGB")
    td = ImageDraw.Draw(ti_img)
    # Recessed tactical armor panel seams & corner rivets
    for p in (0, 128, 256, 384):
        td.line([(0, p), (ti_sz, p)], fill=(72, 80, 94), width=3)
        td.line([(0, p + 3), (ti_sz, p + 3)], fill=(228, 234, 244), width=1)
        td.line([(p, 0), (p, ti_sz)], fill=(72, 80, 94), width=3)
    for gy in range(0, ti_sz, 128):
        for gx in range(0, ti_sz, 128):
            for rx, ry in ((12, 12), (116, 12), (12, 116), (116, 116)):
                td.ellipse([gx + rx - 3, gy + ry - 3, gx + rx + 3, gy + ry + 3], fill=(95, 104, 118))
    save_webp(ti_img, "robot_titanium_diff.webp", quality=88)

    # 5. Neutral-luminance human facial shading map (multiplies cleanly over ANY skin tone!)
    # UV mapping of buildLoftGeo: u=0.25 is front (+Z, theta=PI/2), v=0 (chin) -> v=1 (top of skull)
    fw, fh = 512, 512
    # Start near white (242,238,234) so skinColor tint passes through naturally
    f_arr = np.full((fh, fw, 3), [244, 240, 236], dtype=np.float32)
    fy_g, fx_g = np.mgrid[0:fh, 0:fw].astype(np.float32)
    u = fx_g / fw
    v = 1.0 - fy_g / fh  # image y=0 is v=1 (top of head), y=fh is v=0 (chin)
    # Angular distance from front center u=0.25
    du = np.minimum(np.abs(u - 0.25), 1.0 - np.abs(u - 0.25))
    # Soft cheek warmth & jawline contour
    cheek_l = np.exp(-(((u - 0.185) / 0.045) ** 2 + ((v - 0.42) / 0.08) ** 2))
    cheek_r = np.exp(-(((u - 0.315) / 0.045) ** 2 + ((v - 0.42) / 0.08) ** 2))
    f_arr[..., 0] = np.clip(f_arr[..., 0] + (cheek_l + cheek_r) * 10.0, 0, 255)
    f_arr[..., 1] = np.clip(f_arr[..., 1] - (cheek_l + cheek_r) * 12.0, 0, 255)
    f_arr[..., 2] = np.clip(f_arr[..., 2] - (cheek_l + cheek_r) * 14.0, 0, 255)
    # Subtle orbital eye-socket ambient occlusion
    orb_l = np.exp(-(((u - 0.205) / 0.032) ** 2 + ((v - 0.54) / 0.045) ** 2))
    orb_r = np.exp(-(((u - 0.295) / 0.032) ** 2 + ((v - 0.54) / 0.045) ** 2))
    orb = np.clip(orb_l + orb_r, 0, 1) * 0.22
    f_arr *= (1.0 - orb[..., None])
    # Realistic soft mouth/lip crease at v=0.28, u=0.25
    lip_mask = np.exp(-(((u - 0.25) / 0.042) ** 2 + ((v - 0.28) / 0.018) ** 2))
    lip_line = np.exp(-(((u - 0.25) / 0.038) ** 2 + ((v - 0.28) / 0.0045) ** 2))
    f_arr[..., 0] = f_arr[..., 0] * (1.0 - 0.14 * lip_mask) - 45.0 * lip_line
    f_arr[..., 1] = f_arr[..., 1] * (1.0 - 0.32 * lip_mask) - 65.0 * lip_line
    f_arr[..., 2] = f_arr[..., 2] * (1.0 - 0.30 * lip_mask) - 65.0 * lip_line
    # Chin & under-jaw soft shadow
    chin_sh = np.clip((0.16 - v) / 0.16, 0.0, 1.0) * 0.24
    f_arr *= (1.0 - chin_sh[..., None])
    # Subtle natural skin grain
    grain = (make_fBm(fw, seed=808, octaves=4) - 0.5) * 10.0
    f_arr = np.clip(f_arr + grain[..., None], 30, 255).astype(np.uint8)
    save_webp(Image.fromarray(f_arr, "RGB"), "human_face_detail.webp", quality=88)

    print("   ✓ foliage_leaf.webp, skin_norm.webp, alien_chitin_*.webp, robot_titanium_diff.webp, human_face_detail.webp")


def main() -> None:
    bases = build_base_surfaces()
    build_sky_hdris()
    build_toronto_facades(bases)
    build_foliage_and_bio_maps()
    files = sorted(OUT_DIR.glob("*.webp"))
    total_mb = sum(f.stat().st_size for f in files) / (1024 * 1024)
    print(f"[5/5] DONE! Built {len(files)} GPU-ready PBR WebP assets in {OUT_DIR} ({total_mb:.2f} MB total).")


if __name__ == "__main__":
    main()
