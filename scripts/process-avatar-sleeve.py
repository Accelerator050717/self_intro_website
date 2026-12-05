"""Bend the original registered hoodie sleeve around its existing elbow pivot.

This local bake deforms the original garment UVs along a tangent circular
arc, leaving the shoulder and cuff attached to their original joint spaces.
It uses the five existing rig layers; no reference photographs are required.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, minimum_filter, maximum_filter

ROOT = Path(__file__).resolve().parents[1]
RIG = ROOT / 'public/images/avatar/rig'
# Padding isolates all nontransparent pixels from neighbouring atlas tiles.
LEFT, TOP, WIDTH, HEIGHT = 422, 484, 148, 178
ELBOW = np.array([488, 584])
TANGENT = np.array([.412, .911])
TANGENT /= np.linalg.norm(TANGENT)
NORMAL = np.array([-TANGENT[1], TANGENT[0]])
Y, X = np.indices((HEIGHT, WIDTH))
OFFSETS = np.stack((X + LEFT, Y + TOP), axis=-1) - ELBOW


def bend(source, angle):
    # 80 registered pixels of cloth wrap the elbow. Above and below the bend
    # the original sleeve moves rigidly with the upper arm and forearm.
    length = 40
    theta = np.deg2rad(angle)
    radius = length / np.tan(theta / 2)
    t, n = OFFSETS @ TANGENT, OFFSETS @ NORMAL
    c, s = np.cos(theta), np.sin(theta)
    fore_t, fore_n = c * t + s * n, -s * t + c * n
    phase = np.arctan2((t + length) / radius, 1 - n / radius) / theta
    wrap = np.clip(phase, 0, 1)
    radial = np.hypot(t + length, n - radius)
    across = (radius - np.sign(radius) * radial) / (1 - .16 * np.sin(np.pi * wrap) ** 2)
    straight = t < -length
    distal = fore_t > length
    original_t = np.where(straight, t, np.where(distal, fore_t, (2 * wrap - 1) * length))
    original_n = np.where(straight, n, np.where(distal, fore_n, across))
    sample = ELBOW + original_t[:, :, None] * TANGENT + original_n[:, :, None] * NORMAL
    # Keep the working cuff aligned with the wrist projection in avatar-motion.
    reach = np.sin(np.pi * np.clip(-angle / 98, 0, 1))
    projection = 1 - .125 * reach ** 2 * np.clip((original_t + length) / (2 * length), 0, 1)
    sample[:, :, 1] = ELBOW[1] + (sample[:, :, 1] - ELBOW[1]) / projection
    coords = sample[:, :, ::-1].transpose(2, 0, 1)
    value = np.stack([map_coordinates(chan, coords, order=1, mode='constant')
                      for chan in source.transpose(2, 0, 1)], axis=-1)
    value[:, :, :3] /= np.maximum(value[:, :, 3:] / 255, .001)
    value[~(straight | distal | ((phase >= 0) & (phase <= 1)))] = 0

    # Inside a very deep bend the cuff-facing cloth compresses. Round the
    # subpixel spikes made when a dark, loose fold turns past 90 degrees.
    amount = np.clip((-angle - 65) / 27, 0, 1)
    if amount > 0:
        alpha = value[:, :, 3] / 255
        opened = maximum_filter(minimum_filter(alpha, 5), 5)
        softened = np.clip((gaussian_filter(opened, 1.45) - .5) * 4.4 + .5, 0, 1)
        inside_fold = (1 - np.clip(np.abs(original_t) / length, 0, 1) ** 4) * (original_n < -5)
        value[:, :, 3] = (alpha + (np.minimum(alpha, softened) - alpha) * amount * inside_fold) * 255
    value[value[:, :, 3] < .5] = 0
    return Image.fromarray(value.clip(0, 255).round().astype(np.uint8))


def main():
    sleeve = Image.open(RIG / 'upper-arm.webp').convert('RGBA')
    sleeve.alpha_composite(Image.open(RIG / 'forearm.webp').convert('RGBA'))
    pixels = np.asarray(sleeve).astype(float)
    pixels[:, :, :3] *= pixels[:, :, 3:] / 255
    sheet = Image.new('RGBA', (8 * WIDTH, 8 * HEIGHT))
    for index in range(59):
        tile = (bend(pixels, -2 * index) if index else
                sleeve.crop((LEFT, TOP, LEFT + WIDTH, TOP + HEIGHT)))
        x1, y1, x2, y2 = tile.getchannel('A').getbbox()
        if min(x1, y1, WIDTH - x2, HEIGHT - y2) < 2:
            raise ValueError(f'Insufficient tile margin for sleeve {index}: {(x1, y1, x2, y2)}')
        sheet.paste(tile, ((index % 8) * WIDTH, (index // 8) * HEIGHT))
    sheet.save(RIG / 'sleeve-bend.webp', quality=90, method=6, exact=True)


if __name__ == '__main__':
    main()
