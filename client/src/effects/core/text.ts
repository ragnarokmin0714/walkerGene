/** 把文字裡的「{名稱}」換成值；整句由外面給，每種語言才能用自己的語序 */
export const fill = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''))
