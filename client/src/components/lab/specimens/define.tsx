import type { Exhibit } from '@/content/exhibits'
import type { EffectProps } from '@/effects/create-effect'
import { usageOf } from '@/lib/usage'
import type exhibits from '../../../../messages/exhibits/zh-TW.json'
import type { LucideIcon } from 'lucide-react'

export type SliderKey =
  | 'nodes' | 'balls' | 'hue' | 'speed' | 'lines' | 'motes' | 'value' | 'bins' | 'points' | 'rings'
  | 'lag' | 'spread' | 'echoes' | 'steps' | 'blobs' | 'cells' | 'wires' | 'pointer' | 'sway' | 'gain'
  | 'ghosts' | 'candles' | 'rows' | 'columns' | 'lamps' | 'chance' | 'level' | 'shift' | 'noise' | 'count'
  | 'walls' | 'size' | 'pinches' | 'targets' | 'volley' | 'cps' | 'pace' | 'density' | 'zoom' | 'boats'
  | 'orbits' | 'smoothness' | 'jumps' | 'lean' | 'heat' | 'groups' | 'link' | 'tail' | 'dust' | 'spin'
  | 'tilt' | 'links' | 'spikes' | 'petals' | 'probes' | 'walkers' | 'lead' | 'edge' | 'robots'
  | 'reach' | 'pass' | 'bulk' | 'fee' | 'keep' | 'surprise'
  | 'gap' | 'boast' | 'open' | 'light' | 'cards'
export type Values = Partial<Record<SliderKey, number>>

/** 每件展品的名稱、說明與圖上的字，已經是目前的語言 */
export type Texts = typeof exhibits

export interface SliderSpec {
  key: SliderKey
  min: number
  max: number
  step: number
  initial: number
  /** 改了之後要整個重建（例如節點數），不能只更新 */
  rebuild?: boolean
}

/** 大多數特效的速度滑桿；1 是原速，0 是停住 */
export const SPEED: SliderSpec = { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 }

/** 線條是深色的特效要襯一張淺色的紙 */
export const PAPER = 'size-full rounded-lg bg-paper p-5'
/** 同樣是淺色，但偏冷、偏白，給藍紫色字的那一組 */
export const SHEET = 'size-full rounded-lg bg-sheet p-5'

export interface Settings {
  /** 沒有用到亂數的特效沒有種子 */
  seed?: number
  /** 滑桿目前的值；一定有這個特效宣告過的每一項 */
  values: Values
}

/** 每個特效都一樣的部分：說明，以及畫不出來時的替代內容 */
type CanvasProps = Pick<EffectProps<object>, 'label' | 'fallback'>

interface Info {
  icon: LucideIcon
  /** 預設種子；沒有用到亂數的特效不填，也就不顯示種子欄位 */
  seed?: number
  sliders: readonly SliderSpec[]
}

interface Definition<P extends object> extends Info {
  Effect: React.ComponentType<EffectProps<P>>
  className?: string
  /** 把種子和滑桿的值換成特效的參數；要寫字的特效從 texts 拿 */
  params: (values: Values & { seed?: number }, texts: Texts) => NoInfer<P>
  /** 包在特效外面的一層，例如淺色的紙 */
  frame?: string
  /** 疊在特效正中央的東西 */
  overlay?: React.ReactNode
}

interface RenderProps {
  settings: Settings
  canvas: CanvasProps
  texts: Texts
}

/** 一件展品的呈現方式 */
export interface Display extends Info {
  Render: (props: RenderProps) => React.ReactNode
  /** 目前設定對應的程式碼 */
  usage: (settings: Settings, label: string, texts: Texts) => string
}

/** 把一個特效登記成展品：畫面和程式碼都從同一組參數產生，兩邊不會不一致 */
export function define<P extends object>(
  { Effect, className, params, frame, overlay, ...info }: Definition<P>,
): Display {
  const paramsFor = ({ seed, values }: Settings, texts: Texts) => params({ seed, ...values }, texts)

  return {
    ...info,
    Render: ({ settings, canvas, texts }) => {
      const effect = <Effect {...canvas} className={className} params={paramsFor(settings, texts)} />

      if (frame) return <div className={frame}>{effect}</div>

      return overlay ? <div className="relative size-full">{effect}{overlay}</div> : effect
    },
    usage: (settings, label, texts) => usageOf(Effect.displayName ?? '', paramsFor(settings, texts), label),
  }
}

export type Displays = Partial<Record<Exhibit, Display>>
