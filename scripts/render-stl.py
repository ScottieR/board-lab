#!/usr/bin/env python3
"""Render binary STL files to PNG so a human can check a printable piece.

Each image shows the part from above (left and middle) and from below (right), plus a
few numbers that catch the usual mistakes: separate floating bodies, where
the centre of mass sits relative to the foot, and how far it can lean.

Usage:
  python3 scripts/render-stl.py <out-dir> <file.stl> [<file.stl> ...]
  python3 scripts/render-stl.py games/fairy-garden/pieces-preview pieces/out/fairy-garden/*.stl
"""
import struct
import sys
from pathlib import Path

import numpy as np
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection


def read_binary_stl(path):
    data = Path(path).read_bytes()
    (count,) = struct.unpack_from("<I", data, 80)
    rec = np.dtype([("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")])
    return np.frombuffer(data, dtype=rec, count=count, offset=84)["v"].astype(np.float64)


def stats(tris):
    """Volume, centre of mass, number of separate bodies, open edges."""
    a, b, c = tris[:, 0], tris[:, 1], tris[:, 2]
    vol6 = np.einsum("ij,ij->i", a, np.cross(b, c))
    volume = vol6.sum() / 6.0
    com = ((a + b + c) / 4.0 * vol6[:, None]).sum(axis=0) / vol6.sum()
    keys = np.round(tris.reshape(-1, 3), 3)
    _, idx = np.unique(keys, axis=0, return_inverse=True)
    idx = idx.reshape(-1, 3)
    parent = np.arange(idx.max() + 1)

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for t in idx:
        r0, r1, r2 = find(t[0]), find(t[1]), find(t[2])
        parent[r1] = r0
        parent[r2] = r0
    bodies = len({find(i) for i in range(len(parent))})
    edges = np.sort(np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]), axis=1)
    _, counts = np.unique(edges, axis=0, return_counts=True)
    return abs(volume), com, bodies, int((counts != 2).sum())


def subdivide(tris, max_edge=5.0, rounds=4):
    """Split long triangles so matplotlib's back-to-front sorting looks right."""
    for _ in range(rounds):
        a, b, c = tris[:, 0], tris[:, 1], tris[:, 2]
        longest = np.maximum.reduce([np.linalg.norm(a - b, axis=1), np.linalg.norm(b - c, axis=1), np.linalg.norm(c - a, axis=1)])
        big = longest > max_edge
        if not big.any():
            break
        a, b, c = a[big], b[big], c[big]
        ab, bc, ca = (a + b) / 2, (b + c) / 2, (c + a) / 2
        split = np.concatenate([np.stack(t, axis=1) for t in ((a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca))])
        tris = np.concatenate([tris[~big], split])
    return tris


def draw(ax, tris, elev, azim, title):
    tris = subdivide(tris)
    n = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    ln = np.linalg.norm(n, axis=1)
    ln[ln == 0] = 1
    n /= ln[:, None]
    light = np.array([0.35, -0.45, 0.82 if elev > 0 else -0.82])
    light /= np.linalg.norm(light)
    shade = 0.35 + 0.65 * np.clip(n @ light, 0, 1)
    base = np.array([0.45, 0.72, 0.62])
    colors = np.clip(shade[:, None] * base[None, :], 0, 1)
    ax.add_collection3d(Poly3DCollection(tris, facecolors=colors, edgecolors="none", linewidths=0))
    lo, hi = tris.reshape(-1, 3).min(axis=0), tris.reshape(-1, 3).max(axis=0)
    mid, half = (lo + hi) / 2, (hi - lo).max() / 2 * 1.05
    ax.set_xlim(mid[0] - half, mid[0] + half)
    ax.set_ylim(mid[1] - half, mid[1] + half)
    ax.set_zlim(mid[2] - half, mid[2] + half)
    ax.set_box_aspect((1, 1, 1))
    ax.view_init(elev=elev, azim=azim)
    ax.set_xlabel("x")
    ax.set_ylabel("y (nose = +y)")
    ax.set_zlabel("z")
    ax.set_title(title, fontsize=10)


def render(path, out_dir, foot_radius=16.0):
    tris = read_binary_stl(path)
    volume, com, bodies, open_edges = stats(tris)
    pts = tris.reshape(-1, 3)
    size = pts.max(axis=0) - pts.min(axis=0)
    off = float(np.hypot(com[0], com[1]))
    lean = float(np.degrees(np.arctan2(max(foot_radius - off, 0), max(com[2], 1e-6))))
    fig = plt.figure(figsize=(18, 6.6), dpi=100)
    draw(fig.add_subplot(1, 3, 1, projection="3d"), tris, 30, 38, "from above, nose (+y) toward you")
    draw(fig.add_subplot(1, 3, 2, projection="3d"), tris, 89.9, -90, "straight down (nose = up the page)")
    draw(fig.add_subplot(1, 3, 3, projection="3d"), tris, -38, -58, "from below (foot must be open)")
    fig.suptitle(
        f"{Path(path).name}   {size[0]:.1f} × {size[1]:.1f} × {size[2]:.1f} mm   {len(tris)} triangles\n"
        f"bodies: {bodies}   open edges: {open_edges}   volume: {volume / 1000:.1f} cm³   "
        f"centre of mass: x {com[0]:.1f}, y {com[1]:.1f}, z {com[2]:.1f} mm   "
        f"({off:.1f} mm off-centre; tips past {lean:.0f}° lean on a Ø{foot_radius * 2:.0f} foot)",
        fontsize=9,
    )
    out = Path(out_dir) / (Path(path).stem + ".png")
    fig.savefig(out, bbox_inches="tight")
    plt.close(fig)
    print(f"{out}  bodies={bodies} open_edges={open_edges} vol_cm3={volume / 1000:.1f} "
          f"com=({com[0]:.1f},{com[1]:.1f},{com[2]:.1f}) off={off:.1f}mm tip_deg={lean:.0f}")


def main(argv):
    if len(argv) < 3:
        print(__doc__)
        return 2
    out_dir = Path(argv[1])
    out_dir.mkdir(parents=True, exist_ok=True)
    for p in argv[2:]:
        render(p, out_dir)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
