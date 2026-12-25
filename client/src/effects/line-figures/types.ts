export type FigureName =
  | 'chroma' | 'silk' | 'relief' | 'meridian' | 'synapse' | 'helix' | 'ember' | 'infinity' | 'iris' | 'zenith'

export interface LineFiguresParams {
  seed?: number
  /** 要畫哪幾個，依序排成格子；不給就十個都畫 */
  figures?: readonly FigureName[]
  speed?: number
}
