import identity from '../../../config/brand.json' with { type: 'json' }

export const brand = {
  ...identity,
  applicationName: identity.fullName,
  browserTitle: identity.fullName,
  storagePrefix: identity.id,
} as const

export function pageTitle(title: string) {
  return title + ' · ' + brand.shortName
}

export function storageKey(key: string) {
  return brand.storagePrefix + ':' + key
}
