export const cases = [
  {
    name: 'wire-ring',
    page: 'web2/index.html',
    canvas: 'wires',
    module: '/src/effects/wire-ring/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 60, 200],
    patches: [
      // 停在第四階段：一條線一直亮著，其他線輪流有光點
      ['go(0, false); play(CONFIG.autoplay && !calm);', 'go(3, false); t = 1; play(false);'],
      ['g.strokeStyle = past(6, 2.6) ? PINK', 'return; g.strokeStyle = past(6, 2.6) ? PINK'],
    ],
    params: `(() => {
      const wire = ([x0, y0, x1, y1, h, v], color, alpha, more) => ({
        start: [x0 - 560, y0 - 612], end: [x1 - 560, y1 - 612], leave: [h, v], color, alpha, ...more,
      })
      const quiet = [[532, 300, 546, 418, 0, 1], [760, 505, 740, 539, -1, 0], [760, 697, 748, 658, -1, 0],
        [760, 889, 690, 756, -1, 0], [340, 927, 407, 731, 1, 0]]
      return {
        accent: '#f0a040',
        pointer: 360 / 7,
        offset: [20, -63],
        wires: [
          wire([340, 246, 452, 451, 1, 0], '#f0a040', 1, { flow: 'always' }),
          ...quiet.map((points) => wire(points, '#5b7391', .6, { flow: 'turns' })),
          wire([340, 440, 392, 515, 1, 0], '#5a6672', .8),
          wire([726, 330, 692, 500, 0, 1], '#f0a040', .75, { dash: [5, 6] }),
          wire([444, 866, 488, 792, 0, -1], '#4a545c', .4, { dash: [2, 6] }),
        ],
      }
    })()`,
  },
]
