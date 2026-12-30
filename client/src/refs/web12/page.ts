import createBloom from '@/effects/fiber-bloom/engine'
import { startDesk } from '../desk/desk'
import { mount } from '../kit'

void startDesk({
  id: '01',
  name: 'Bloom',
  method: 'Range / KNN',
  size: 1,
  seed: 5,
  figures: ['iris', 'zenith', 'chroma', 'ember', 'synapse', 'helix', 'silk', 'relief', 'meridian', 'infinity'],
  strip: ['phase', 'peaks', 'ticks', 'wave'],
  mountCore: (canvas) => void mount(canvas, createBloom, { seed: 5 }),
})
