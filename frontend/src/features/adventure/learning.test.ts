import { afterEach, expect, test, vi } from 'vitest'
import { learningClient } from './learning'

const data = (value: object, status = 200) =>
  new Response(JSON.stringify({ data: value }), { status })
afterEach(() => {
  vi.restoreAllMocks()
})

test.each([false, true])(
  'DEV Math retries with fresh CSRF only on the original revision (changed=%s)',
  async (changed) => {
    const token = 'first-test-value'
    const row = { id: 'test-session', stageVersion: 'math-single-1', version: 4, csrf: token }
    const fetcher = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(data(row))
      .mockResolvedValueOnce(data({}, 403))
      .mockResolvedValueOnce(
        data({ ...row, version: changed ? 5 : 4, csrf: 'second-test-value' }),
      )
      .mockResolvedValueOnce(data({ outcome: 'matched' }))
    const client = learningClient('luna', true)
    const current = await client.current()
    const request = client.write(
      current,
      'attempts',
      { answer: { pairs: { q0: 'a1' } } },
      'test-request',
    )
    if (changed) await expect(request).rejects.toThrow('403')
    else await expect(request).resolves.toMatchObject({ outcome: 'matched' })
    expect(fetcher.mock.calls.map(([, options]) => options?.method ?? 'GET')).toEqual(
      changed ? ['GET', 'POST', 'GET'] : ['GET', 'POST', 'GET', 'POST'],
    )
    if (!changed) {
      const first = fetcher.mock.calls[1]![1]!,
        second = fetcher.mock.calls[3]![1]!
      expect(second.body).toEqual(first.body)
      expect(second.headers).toEqual({ ...first.headers, 'X-CSRF-Token': 'second-test-value' })
    }
  },
)

test('Family attempts still read the family session before submitting', async () => {
  const fetcher = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(data({ id: 'demo', version: 1, stageVersion: 'math-single-1' }))
    .mockResolvedValueOnce(data({ csrf: 'test-value' }))
    .mockResolvedValueOnce(data({ outcome: 'matched' }))
  const client = learningClient('synthetic', false)
  const row = await client.current()
  await client.write(row, 'attempts', {}, 'test-request')
  expect(fetcher.mock.calls[1]![0]).toBe('/api/v1/session')
  expect(fetcher.mock.calls[2]![1]?.method).toBe('POST')
})
