import { expect, type Page } from '@playwright/test'
import { button } from './studio-helpers'
export const canvas = (p: Page) => p.locator('canvas')
export const click = (p: Page, title: string) => button(p, title).click()
export async function openLumi(p: Page, route = 'character-studio') {
  await p.goto('/dev/' + route)
  await expect(canvas(p)).toHaveAttribute('data-present', 'studio')
  await expect(p.locator('main')).toHaveAttribute('data-busy', 'false')
  await settle(p)
}
export async function settle(p: Page) {
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].filter((i) => i.complete).map((i) => i.decode()))
    await new Promise<void>((ok) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
    )
  })
}
export async function choose(p: Page, label: string, value: string) {
  await p.getByRole('combobox', { name: label, exact: true }).selectOption({ label: value })
}
export async function setting(p: Page, label: string, value: string) {
  await click(p, 'Pengaturan')
  await choose(p, label, value)
  await click(p, 'Tutup')
  await expect(p.getByRole('dialog')).toHaveCount(0)
}
export async function turn(p: Page, times: number) {
  for (let n = 0; n < times; n++) await click(p, 'Putar kanan')
  await settle(p)
}
export async function assign(p: Page, part: string) {
  await click(p, part)
  await expect(p.locator('main')).toHaveAttribute('data-busy', 'false')
  await settle(p)
}
