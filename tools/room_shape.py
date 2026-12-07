"""The shape of the room as each viewpoint sees it, small enough for a web page. Used by tools/stills.py.

tools/room_scene.py measures how far away everything is with ray casts and saves <name>_geo.npy: 1/distance, 2 rays a
cell each way. Here that becomes a lossless picture of 961 x 541 points, 10 to 70 KB:

    red, green   1/distance in 16 bits (0 is endlessly far; the nearest point is 65535)
    blue         0-127: how far to trust this point when it is seen from somewhere else
                 +128: the cell to its lower right is torn, stretched between an object and what is behind it
"""
import json

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

RAYS = 2                # rays a cell, each way, as measured by room_scene.py
STEP = 0.005            # a jump: neighbours differ by half a percent more than either surface's own slope explains
AROUND = [(0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)]


def shift(a, dy, dx, n=1):
    """a, read n steps away in one direction; past the border the last value repeats"""
    h, w = a.shape
    return a[np.clip(np.arange(h) + n * dy, 0, h - 1)[:, None], np.clip(np.arange(w) + n * dx, 0, w - 1)[None, :]]


def jump_to(near, d):
    """Where the neighbour in direction d is a different, nearer surface; and that surface, continued on its own slope to here."""
    q, q2, back = shift(near, *d), shift(near, *d, 2), shift(near, *d, -1)
    rise, its_slope, our_slope = q - near, q2 - q, near - back
    least = STEP * np.maximum(q, 1e-6)
    jump = (rise > least) & (np.abs(rise - its_slope) > least) & (np.abs(rise - our_slope) > least)
    return jump, q - np.clip(its_slope, -0.004 * q, 0.004 * q)


def trust(mask, cells):
    """0 on the mask, rising smoothly to 1 this many cells away"""
    if not mask.any():
        return np.ones(mask.shape)
    t = np.clip(distance_transform_edt(~mask) / cells, 0, 1)
    return t * t * (3 - 2 * t)


def shape_of_room(near):
    # Carry each nearer surface a little past its outline, along its own plane: the object keeps its edge, and what
    # stretches when the camera moves is the background.
    rim = np.ones(near.shape)                       # that margin is background seen at the wrong distance: trusted less the further out it is
    for n in range(RAYS + 1):
        best = near.copy()
        for d in AROUND:
            jump, value = jump_to(near, d)
            best = np.where(jump & (value > best), value, best)
        rim[best != near] = 1 - (n + 1) / (RAYS + 1.5)
        near = best
    v, rim = near[::RAYS, ::RAYS], rim[::RAYS, ::RAYS]
    behind, far_behind = np.zeros(v.shape, bool), np.zeros(v.shape, bool)
    across, down = np.zeros(v.shape, bool), np.zeros(v.shape, bool)      # a big jump to the next point, right and below
    for d in AROUND:
        jump, _ = jump_to(v, d)
        big = jump & (shift(v, *d) - v > 0.06 * shift(v, *d))            # a chair against the wall, not a step within the chair
        behind |= jump
        far_behind |= big
        if d == (0, 1):
            across |= big
        if d == (0, -1):
            across |= shift(big, 0, 1)
        if d == (1, 0):
            down |= big
        if d == (-1, 0):
            down |= shift(big, 1, 0)
    torn = across | shift(across, 1, 0) | down | shift(down, 0, 1)
    # Background beside a nearer object is what another viewpoint shows better, so trust it gradually: over 14 cells, or
    # 2 at a small step. The object itself is trusted right up to its outline, and its margin less and less.
    sure = rim
    if behind.any():
        nearest = distance_transform_edt(~behind, return_distances=False, return_indices=True)
        background = v <= v[tuple(nearest)] * 1.03
        sure = np.where(background, np.minimum(trust(far_behind, 14), trust(behind, 2)), rim)
    return v, sure, torn


def shape_of_chair(near):
    """Your chair alone. Transparency cuts it out, so its shape simply carries on past its outline."""
    nearest = distance_transform_edt(near == 0, return_distances=False, return_indices=True)
    v = gaussian_filter(near[tuple(nearest)], RAYS * 0.75)[::RAYS, ::RAYS]
    return v, np.ones(v.shape), np.zeros(v.shape, bool)


def pack(measured, out_dir):
    """One <name>_geo.npy to <name>-shape.webp. Returns what the page needs to read it, with the camera it was seen from."""
    name = measured.stem[:-4]
    v, sure, torn = (shape_of_chair if name.endswith("-mine") else shape_of_room)(np.load(measured).astype(np.float64))
    most = float(v.max())
    q = np.round(v / most * 65535).astype(np.uint32)
    rgb = np.dstack([q >> 8, q & 255, np.round(sure * 127).astype(np.uint32) + 128 * torn]).astype(np.uint8)
    p = out_dir / f"{name}-shape.webp"
    Image.fromarray(rgb).save(p, lossless=True, quality=100, method=6)
    assert (np.asarray(Image.open(p).convert("RGB")) == rgb).all(), f"{p.name} was not stored exactly"
    print(f"{name}-shape: {v.shape[1]}x{v.shape[0]}, {torn.mean() * 100:.1f}% of cells torn, {p.stat().st_size / 1024:.0f} KB")
    return {"most": round(most, 6), "grid": [v.shape[1], v.shape[0]], **json.loads(measured.with_suffix(".json").read_text())}
