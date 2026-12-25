/** 特效室的展品，順序就是輪盤上的順序；名稱與說明寫在 messages 的 lab.effects */
export const EXHIBITS = [
  'orbitGlobe', 'metaballs', 'flowLines', 'neuralSphere', 'dropHistogram', 'randomWalker',
  'contourCloud', 'heatField', 'sparkFlight', 'followRibbon', 'tideGauge', 'ghostPaths', 'glowArea',
  'candles', 'depthWalls', 'priceLadder', 'runSteps', 'lagBars', 'linkMatrix', 'phaseFan',
  'pinchRibbon', 'echoLines', 'wireRing', 'hexRadar', 'signalGrid', 'chargeBar', 'typewriter',
  'rollingNumber', 'pixelNumber', 'ledSign', 'palmScan', 'inkSmoke', 'signalScope', 'aerialScan',
  'orbitTrack',
] as const

export type Exhibit = (typeof EXHIBITS)[number]
