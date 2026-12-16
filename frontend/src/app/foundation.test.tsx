import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { readFileSync } from 'node:fs'
import { App } from './App'
import { brand, pageTitle, storageKey } from './brand'
import { apiPath, portNumber } from './environment'
import { isPlaying } from '@/engine/animation/motion'
import { palette } from '@/design/palette'
import { release } from '@/engine/rendering/asset'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Texture } from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
afterEach(cleanup)
describe('Fondasi aplikasi', () => {
  it('menjaga identitas, judul browser dan prefix tanpa menyimpan data', () => {
    expect(brand.applicationName).toBe('Luminova Learning Adventure')
    expect(brand.shortName).toBe('Luminova')
    expect(brand.tagline).toBe('Little Minds, Infinite Wonders.')
    expect(pageTitle('Diagnostik sistem')).toBe('Diagnostik sistem · Luminova')
    expect(storageKey('volume')).toBe('luminova:volume')
    expect(brand.assets.logo).toBeNull()
  })
  it('merender halaman dan memproses rute yang tidak terdaftar', () => {
    render(
      <MemoryRouter initialEntries={['/tidak-ada']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading').textContent).toBe('Halaman tidak ditemukan')
    expect(screen.getByRole('link').getAttribute('href')).toBe('/')
  })
  it('menolak URL API lintas origin dan port di luar rentang', () => {
    expect(apiPath(undefined)).toBe('/api/v1')
    expect(() => apiPath('https://example.invalid')).toThrow()
    expect(() => apiPath('')).toThrow()
    expect(portNumber('5173', 8080)).toBe(5173)
    for (const bad of ['80', '65536', '0', '8x']) expect(() => portNumber(bad, 8080)).toThrow()
  })
  it('menyediakan sepuluh warna dari satu sumber', () => {
    const css = readFileSync('src/design/tokens.css', 'utf8')
    expect(Object.keys(palette)).toHaveLength(10)
    for (const key of Object.keys(palette)) expect(css).toContain('--color-' + key + ':')
    expect(css).toContain('prefers-reduced-motion')
  })
  it('menjeda loop saat tersembunyi, dijeda atau reduced motion', () => {
    const active = { paused: false, reduced: false, visible: true }
    expect(isPlaying(active)).toBe(true)
    for (const change of [{ paused: true }, { reduced: true }, { visible: false }])
      expect(isPlaying({ ...active, ...change })).toBe(false)
  })
  it('melepas tiap sumber bersama tepat sekali', () => {
    const scene = new Group()
    const geometry = new BoxGeometry()
    const texture = new Texture()
    const material = new MeshBasicMaterial({ map: texture })
    scene.add(new Mesh(geometry, material), new Mesh(geometry, material))
    let disposed = 0
    for (const target of [texture, material, geometry])
      target.addEventListener('dispose', () => disposed++)
    expect(release({ scene } as GLTF)).toEqual({ geometries: 1, materials: 1, textures: 1 })
    expect(disposed).toBe(3)
  })
})
