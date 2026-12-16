export const palette = {
  magic: 'Magic Purple',
  sky: 'Sky Blue',
  mint: 'Mint Green',
  sun: 'Sunshine Yellow',
  coral: 'Coral Pink',
  peach: 'Peach Orange',
  cream: 'Cream',
  cloud: 'Cloud',
  white: 'White',
  midnight: 'Midnight',
}
export function token(name: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue('--' + name)
    .trim()
}
