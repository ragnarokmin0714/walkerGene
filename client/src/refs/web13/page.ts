import './nebula.css'
import createNebula from '@/effects/orbit-nebula/engine'
import { startDesk } from '../desk/desk'
import { mount } from '../kit'

void startDesk({
  id: '07',
  name: 'Nebula',
  method: 'Decay / logit',
  size: 2,
  seed: 77,
  figures: ['silk', 'relief', 'meridian', 'infinity', 'iris', 'ember', 'helix', 'zenith', 'chroma', 'synapse'],
  strip: ['ticks', 'wave', 'phase', 'peaks'],
  mountCore: (canvas) => void mount(canvas, createNebula, { seed: 5 }),
})
