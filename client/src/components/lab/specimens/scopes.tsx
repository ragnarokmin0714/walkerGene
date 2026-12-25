import { Hand, Map, Radar, Satellite, Wind } from 'lucide-react'
import { AerialScan } from '@/effects/aerial-scan'
import { InkSmoke } from '@/effects/ink-smoke'
import { OrbitTrack } from '@/effects/orbit-track'
import { PalmScan } from '@/effects/palm-scan'
import { SignalScope } from '@/effects/signal-scope'
import { hueToRgb } from '@/lib/color'
import { define, type Displays, type SliderSpec } from './define'

const SPEED: SliderSpec = { key: 'speed', min: 0, max: 3, step: 0.1, initial: 1 }

/** 還原舊作與兩種諜報螢幕外觀時做的特效 */
export const SCOPES = {
  palmScan: define({
    icon: Hand,
    Effect: PalmScan,
    seed: 7,
    sliders: [{ key: 'points', min: 6, max: 60, step: 1, initial: 26, rebuild: true }, SPEED],
    params: ({ seed, points, speed }) => ({ seed, points, speed, loop: true }),
  }),
  inkSmoke: define({
    icon: Wind,
    Effect: InkSmoke,
    seed: 48,
    sliders: [
      { key: 'hue', min: 0, max: 360, step: 1, initial: 205 },
      { key: 'density', min: 0.2, max: 2, step: 0.1, initial: 1 },
      SPEED,
    ],
    params: ({ seed, hue = 205, density, speed }) => ({ seed, color: hueToRgb(hue), density, speed }),
  }),
  signalScope: define({
    icon: Radar,
    Effect: SignalScope,
    className: 'aspect-[1.9/1] h-auto max-h-full',
    seed: 3,
    sliders: [SPEED],
    params: ({ seed, speed }) => ({ seed, speed }),
  }),
  aerialScan: define({
    icon: Map,
    Effect: AerialScan,
    seed: 4,
    sliders: [
      { key: 'zoom', min: 0.8, max: 4, step: 0.1, initial: 1.5 },
      { key: 'boats', min: 0, max: 3, step: 1, initial: 3 },
      SPEED,
    ],
    params: ({ seed, zoom, boats, speed }) => ({ seed, zoom, boats, speed }),
  }),
  orbitTrack: define({
    icon: Satellite,
    Effect: OrbitTrack,
    seed: 6,
    sliders: [{ key: 'orbits', min: 3, max: 9, step: 1, initial: 7, rebuild: true }, SPEED],
    params: ({ seed, orbits, speed }) => ({ seed, rings: orbits, speed }),
  }),
} satisfies Displays
