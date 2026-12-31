/** 特效室的展品，分成五組。順序就是輪盤上的順序；名稱、說明與圖上的字寫在 messages/exhibits */
export const EXHIBIT_GROUPS = {
  forms: [
    'orbitGlobe', 'metaballs', 'neuralSphere', 'strandSwarm', 'satelliteShell', 'flowLines', 'twistStrands',
    'lineFigures', 'compassStar', 'contourCloud', 'sparkFlight', 'inkSmoke', 'echoLines', 'pinchRibbon', 'phaseFan',
    'fiberBloom', 'orbitNebula', 'paperWheel', 'driftDashes', 'fiberTorus', 'sharedStars',
    'codeBall', 'engraving',
  ],
  models: [
    'posteriorFan', 'particleFilter', 'jumpFinder', 'crowdLattice', 'fitSurface', 'noiseSpectrum', 'tailCloud',
    'banditLanes', 'flowBuckets', 'capitalTree', 'randomWalker', 'dropHistogram', 'ghostPaths', 'waveletMap', 'lookAlikes',
    'signalSieve', 'formulaTree', 'leadRing', 'forecastRace', 'honestBand', 'edgeChains', 'exitGates', 'payoffMatrix',
    'pairSweep', 'newsBend', 'strikePaths', 'trustCurve', 'beliefField', 'returnSurface',
  ],
  charts: [
    'glowArea', 'candles', 'treeMap', 'followRibbon', 'tideGauge', 'rankTable', 'depthWalls', 'priceLadder',
    'mirrorFlow', 'shareBars', 'runSteps', 'yieldCurve', 'lagBars', 'linkMatrix', 'priceGrid', 'heatField',
    'waterLine', 'peakBars', 'sampleTraces', 'scoreLadder', 'bubbleTape', 'blockStream', 'minuteWall', 'bookHeat', 'longShort',
  ],
  parts: [
    'typewriter', 'rollingNumber', 'pixelNumber', 'ledSign', 'alertStack', 'chargeBar', 'signalGrid', 'tickDial',
    'liveTiles', 'cardLinks', 'appWipe', 'querySteps', 'taskRouter', 'classDiagram', 'branchGraph', 'deployOrder',
    'terminalFarm', 'arcGauge', 'robotParade', 'sortingBowl', 'cardFlight',
  ],
  gauges: [
    'housePlan', 'houseModel', 'signalScope', 'twoClocks', 'hexRadar', 'wireRing', 'palmScan', 'aerialScan',
    'orbitTrack', 'fileGraph', 'halftoneDiff', 'outcomeFan',
  ],
} as const

export type ExhibitGroup = keyof typeof EXHIBIT_GROUPS
export type Exhibit = (typeof EXHIBIT_GROUPS)[ExhibitGroup][number]

export const GROUPS = Object.keys(EXHIBIT_GROUPS) as ExhibitGroup[]
export const EXHIBITS: readonly Exhibit[] = GROUPS.flatMap((group): readonly Exhibit[] => EXHIBIT_GROUPS[group])
