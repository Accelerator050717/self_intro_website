"""Bake registered fingertip shapes from the supplied local reference stills.

Run after process-avatar-rig.py with .venv-assets/Scripts/python.exe. Only
the small hand pixels are used. The private reference images stay local.
"""
from hashlib import sha256
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import binary_fill_holes, distance_transform_edt, label, map_coordinates

ROOT = Path(__file__).resolve().parents[1]
RIG = ROOT / 'public/images/avatar/rig'
REFERENCES = ROOT / '.verification/avatar-interaction/reference'
TILE = 96
ORIGIN = np.array([462, 627])
WRIST = np.array([507, 647]) - ORIGIN
GRID = np.indices((TILE, TILE))[::-1].transpose(1, 2, 0).reshape(-1, 2)
ANGLE = np.deg2rad(150)
ROTATE = np.array([[np.cos(ANGLE), -np.sin(ANGLE)], [np.sin(ANGLE), np.cos(ANGLE)]])


def silhouette(rgb):
    red, green, blue = rgb.transpose(2, 0, 1).astype(float)
    # The reference has a cool studio background. Keep the connected area
    # of warm skin inside the hand crop and retain softly antialiased edges.
    confidence = np.minimum.reduce(((red - blue - 5) / 14,
                                    (red - green + 2) / 9, (red - 80) / 38))
    matte = np.clip(confidence, 0, 1)
    components, _ = label(matte > .47)
    weights = np.bincount(components.ravel())
    weights[0] = 0
    inside = binary_fill_holes(components == weights.argmax())
    nearby = distance_transform_edt(~inside) <= 1.4
    return 255 * np.maximum(matte * nearby, inside & (matte < .47))


def from_reference(index, digest, box, pivot, scale, tips):
    source = REFERENCES / f'reference-{index:02}.png'
    if sha256(source.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected private reference #{index}')
    crop = np.asarray(Image.open(source).convert('RGB').crop(box))
    rgba = np.dstack((crop, silhouette(crop))).astype(np.uint8)
    mask = rgba[:, :, 3]
    # Extend the skin a few pixels into the unseen part of the cuff. This
    # backing is drawn underneath the original sleeve.
    y, x = np.indices(mask.shape)
    dx = x - (pivot[0] - box[0])
    dy = y - (pivot[1] - box[1])
    cap = (dx / 24) ** 2 + (dy / 15) ** 2 < 1
    _, nearest = distance_transform_edt(mask < 210, return_indices=True)
    extend = cap & (mask < 210)
    rgba[extend, :3] = rgba[nearest[0][extend], nearest[1][extend], :3]
    rgba[extend, 3] = 255
    # Opposite arm in the reference: mirror the palm only, then register it
    # in the down-arm local coordinate system so the existing wrist moves it.
    affine = ROTATE @ np.diag([-scale, scale])
    inverse = np.linalg.inv(affine)
    src = (GRID - WRIST) @ inverse.T + (np.array(pivot) - box[:2])
    transformed = np.asarray(Image.fromarray(rgba).transform(
        (TILE, TILE), Image.Transform.AFFINE,
        tuple(np.c_[inverse, src[0]].ravel()), Image.Resampling.BICUBIC))
    landmarks = (np.array(tips) - pivot) @ affine.T + WRIST
    return transformed, landmarks


def fields(image):
    rgb, alpha = image[:, :, :3], image[:, :, 3].astype(float) / 255
    inside = alpha >= .5
    _, nearest = distance_transform_edt(~inside, return_indices=True)
    filled = rgb[nearest[0], nearest[1]]
    distance = distance_transform_edt(inside) - distance_transform_edt(~inside)
    edge = np.abs(distance) <= 1
    distance[edge] = alpha[edge] - .5
    return filled.astype(float), distance


def match_lighting(pose, original):
    image, points = pose
    target = original[0]
    def skin_mid(rgb):
        return np.median(rgb[:, :, :3][(rgb[:, :, 3] > 235) & (rgb[:, :, 0] > 150)], axis=0)
    shift = (skin_mid(image) - skin_mid(target)) * .72
    depth = distance_transform_edt(image[:, :, 3] >= 128)
    edge = np.exp(-depth / 1.35) * 7
    corrected = image.copy()
    corrected[:, :, :3] = np.clip(image[:, :, :3] - shift - edge[:, :, None], 0, 255)
    return corrected, points


def morph(first, second, t):
    # Align the wrist, palm center and the five fingertip landmarks before
    # blending distance fields. A single moving outline avoids ghost fingers.
    if t <= 0:
        return first[0]
    if t >= 1:
        return second[0]
    anchors = np.array([[0, 0], [95, 0], [95, 95], [0, 95], WRIST, WRIST + [0, -8]])
    p = np.vstack((first[1], anchors))
    q = np.vstack((second[1], anchors))
    intermediate = (1 - t) * p + t * q
    maps = []
    for endpoint, (image, _) in ((p, first), (q, second)):
        offsets = RBFInterpolator(intermediate, endpoint - intermediate, smoothing=1.5)(GRID)
        sample = (GRID + offsets).T[::-1]
        color, dist = fields(image)
        maps.append(np.stack([map_coordinates(channel, sample, order=1, mode='nearest')
                              for channel in [*color.transpose(2, 0, 1), dist]], axis=1))
    result = ((1 - t) * maps[0] + t * maps[1]).reshape(TILE, TILE, 4)
    result[:, :, 3] = np.clip(result[:, :, 3] + .5, 0, 1) * 255
    result[result[:, :, 3] < .5] = 0
    return result.round().astype(np.uint8)


def main():
    down = np.asarray(Image.open(RIG / 'hand.webp').convert('RGBA').crop(
        (*ORIGIN, *(ORIGIN + TILE))))
    # Ordered little, ring, middle, index, thumb and central palm. The
    # original curled fingers partially occlude each other in the base pose.
    closed = (down, np.array([[508,681],[513,684],[518,682],[521,674],
                               [502,675],[514,662]]) - ORIGIN)
    half = from_reference(3, '58454362be656cb742a1a37330fdb5c83bc8e0913c70813aad67072b002e1412',
                          (196,678,308,801), (261,775), .46,
                          [[210,751],[211,729],[218,706],[245,687],[288,694],[263,737]])
    opened = from_reference(5, '08f6d8d103389a47ede83111d59a06e140febbc13b7ffaef603efaebc95272c1',
                            (235,607,372,752), (304,725), .47,
                            [[245,662],[259,636],[287,617],[322,617],[358,650],[305,679]])
    half, opened = match_lighting(half, closed), match_lighting(opened, closed)
    sequence = [morph(closed, half, i / 11) if i <= 11 else morph(half, opened, (i - 11) / 13)
                for i in range(25)]
    rows = [np.concatenate(sequence[i:i + 5], axis=1) for i in range(0, len(sequence), 5)]
    sheet = Image.fromarray(np.concatenate(rows, axis=0))
    sheet.save(RIG / 'hand-opening.webp', quality=95, method=6, exact=True)


if __name__ == '__main__':
    main()
