const ETHEREUM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/
const ETHEREUM_URI_PATTERN = /^ethereum:(\/\/)?(.+)$/i
const CHAIN_ID_PATTERN = /^\d+$/

function extractAddressCandidate(payload: string): string | null {
  const directMatch = payload.trim()
  if (ETHEREUM_ADDRESS_PATTERN.test(directMatch)) {
    return directMatch
  }

  const uriMatch = directMatch.match(ETHEREUM_URI_PATTERN)
  if (!uriMatch) {
    return null
  }

  const uriTarget = uriMatch[2]
  const targetWithoutQuery = uriTarget.split('?')[0]?.trim() ?? ''
  if (!targetWithoutQuery) {
    return null
  }

  const [addressPart, chainPart] = targetWithoutQuery.split('@')
  if (!addressPart || !ETHEREUM_ADDRESS_PATTERN.test(addressPart)) {
    return null
  }
  if (chainPart && !CHAIN_ID_PATTERN.test(chainPart)) {
    return null
  }

  return addressPart
}

export function parseRecipientAddressFromQrPayload(payload: string): string | null {
  if (!payload) {
    return null
  }
  return extractAddressCandidate(payload)
}
