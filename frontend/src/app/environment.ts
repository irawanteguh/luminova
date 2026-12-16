export function portNumber(value: string | undefined, fallback: number) {
  if (value === undefined) return fallback
  if (!/^\d+$/.test(value) || Number(value) < 1024 || Number(value) > 65535)
    throw new Error('Port pengembangan tidak valid')
  return Number(value)
}
export function apiPath(value: string | undefined) {
  if (value !== undefined && value !== '/api/v1')
    throw new Error('VITE_API_BASE harus /api/v1 pada origin aplikasi')
  return '/api/v1'
}
