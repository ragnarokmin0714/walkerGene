import type { Exhibit } from '@/content/exhibits'
import type { EffectProps } from '@/effects/create-effect'
import { usageOf } from '@/lib/usage'
import type { LucideIcon } from 'lucide-react'

export type SliderKey =
  | 'nodes' | 'balls' | 'hue' | 'speed' | 'lines' | 'motes' | 'value' | 'bins' | 'points' | 'rings'
  | 'lag' | 'spread' | 'echoes' | 'steps' | 'blobs' | 'cells' | 'wires' | 'pointer' | 'sway' | 'gain'
  | 'ghosts' | 'candles' | 'rows' | 'columns' | 'lamps' | 'chance' | 'level' | 'shift' | 'noise' | 'count'
  | 'walls' | 'size' | 'pinches' | 'targets' | 'volley' | 'cps' | 'pace' | 'density' | 'zoom' | 'boats'
  | 'orbits'
export type Values = Partial<Record<SliderKey, number>>

export interface SliderSpec {
  key: SliderKey
  min: number
  max: number
  step: number
  initial: number
  /** 改了之後要整個重建（例如節點數），不能只更新 */
  rebuild?: boolean
}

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
  /** 把種子和滑桿的值換成特效的參數；text 是這件展品的說明 */
  params: (values: Values & { seed?: number }, text: string) => NoInfer<P>
  /** 疊在特效正中央的東西 */
  overlay?: React.ReactNode
}

/** 一件展品的呈現方式 */
export interface Display extends Info {
  Render: (props: { settings: Settings, canvas: CanvasProps }) => React.ReactNode
  /** 目前設定對應的程式碼 */
  usage: (settings: Settings, label: string) => string
}

/** 把一個特效登記成展品：畫面和程式碼都從同一組參數產生，兩邊不會不一致 */
export function define<P extends object>(
  { Effect, className, params, overlay, ...info }: Definition<P>,
): Display {
  const paramsFor = ({ seed, values }: Settings, text: string) => params({ seed, ...values }, text)

  return {
    ...info,
    Render: ({ settings, canvas }) => {
      const effect = <Effect {...canvas} className={className} params={paramsFor(settings, canvas.label)} />

      return overlay ? <div className="relative size-full">{effect}{overlay}</div> : effect
    },
    usage: (settings, label) => usageOf(Effect.displayName ?? '', paramsFor(settings, label), label),
  }
}

export type Displays = Partial<Record<Exhibit, Display>>
