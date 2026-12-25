/** 四捨五入到整數，加上千分位逗號 */
export const whole = (value: number): string => Math.round(value).toLocaleString('en-US')
