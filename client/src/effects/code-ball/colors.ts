import { DAY } from '../core/daylight'

export const KIND_COLORS = ['#f2a20c', '#22a45d', '#7a35c9', '#0ea58c', '#e3122f', '#7d86d8'] as const
export const LINK_COLORS = [DAY.blue, '#ee8a0a', '#22a45d', '#7a4be0', '#e3122f'] as const
/** 群組比顏色多，後面的從頭輪；相鄰的兩群不會同色 */
export const GROUP_COLORS = [
  '#e3122f', '#22a45d', '#f5b90a', '#2f5be8', '#f26a1b', '#4a1a9c', '#21b8e6', '#e0157f', '#9ac31c', '#0b7a75', '#b98cf0', '#7c3a12',
] as const
