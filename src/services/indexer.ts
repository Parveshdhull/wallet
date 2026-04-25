import type { Transaction } from '@tetherto/wdk-uikit-react-native'

const INDEXER_BASE_URL = 'https://wdk-api.tether.io'
const INDEXER_BLOCKCHAIN = 'sepolia'
const INDEXER_TOKEN = 'usdt'
// Temporary: testing key stored here due to time limits. Move to secure env/config later.
const INDEXER_API_KEY = 'df7f7934b37ad59a4b976063fb165cc4c15d252da353352d399e33c1bc6a06b5'
const REQUEST_TIMEOUT_MS = 10000
const ETHEREUM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/

type IndexerErrorType = 'missing_api_key' | 'invalid_address' | 'request_failed'

type FetchWalletActivityFailure = {
  success: false
  errorType: IndexerErrorType
}

type FetchWalletActivitySuccess = {
  success: true
  transactions: Transaction[]
}

export type FetchWalletActivityResult = FetchWalletActivitySuccess | FetchWalletActivityFailure

export async function fetchWalletActivity(address: string): Promise<FetchWalletActivityResult> {
  const normalizedAddress = normalizeEthereumAddress(address)
  if (!normalizedAddress) {
    return { success: false, errorType: 'invalid_address' }
  }

  const apiKey = getIndexerApiKey()
  if (!apiKey) {
    return { success: false, errorType: 'missing_api_key' }
  }

  const controller = new AbortController()
  const timeoutHandle = setTimeout(() => {
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  try {
    const endpoint = buildWalletTransfersEndpoint(normalizedAddress)
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      return { success: false, errorType: 'request_failed' }
    }

    const responseData: unknown = await response.json()
    const transfers = getTransfers(responseData)
    const transactions = sortTransfersByRecency(transfers)
      .map((transfer, index) => mapTransferToTransaction(transfer, normalizedAddress, index))
      .filter((transaction): transaction is Transaction => transaction !== null)

    return { success: true, transactions }
  } catch {
    return { success: false, errorType: 'request_failed' }
  } finally {
    clearTimeout(timeoutHandle)
  }
}

function getIndexerApiKey(): string {
  return INDEXER_API_KEY.trim()
}

function normalizeEthereumAddress(address: string): string | null {
  const trimmedAddress = address.trim()
  if (!trimmedAddress) {
    return ''
  }

  if (!ETHEREUM_ADDRESS_PATTERN.test(trimmedAddress)) {
    return null
  }

  return trimmedAddress.toLowerCase()
}

function buildWalletTransfersEndpoint(normalizedAddress: string): string {
  const encodedAddress = encodeURIComponent(normalizedAddress)
  return `${INDEXER_BASE_URL}/api/v1/${INDEXER_BLOCKCHAIN}/${INDEXER_TOKEN}/${encodedAddress}/token-transfers`
}

function getTransfers(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload.filter(isRecord)
  }

  if (!isRecord(payload)) {
    return []
  }

  const listCandidates = [
    payload.data,
    payload.transfers,
    payload.items,
    payload.results,
  ]

  for (const candidate of listCandidates) {
    if (Array.isArray(candidate)) {
      return candidate.filter(isRecord)
    }
  }

  return []
}

function sortTransfersByRecency(transfers: Record<string, unknown>[]): Record<string, unknown>[] {
  return [...transfers].sort((leftTransfer, rightTransfer) => {
    const leftSortValue = getTransferSortValue(leftTransfer)
    const rightSortValue = getTransferSortValue(rightTransfer)
    return rightSortValue - leftSortValue
  })
}

function getTransferSortValue(transfer: Record<string, unknown>): number {
  const timestampValue = getNumericValue(
    transfer,
    'timestamp',
    'timeStamp',
    'blockTimestamp',
    'createdAt',
    'date',
  )
  if (timestampValue !== null) {
    return timestampValue > 1_000_000_000_000 ? timestampValue : timestampValue * 1000
  }

  const blockNumber = getNumericValue(transfer, 'blockNumber', 'block')
  if (blockNumber !== null) {
    return blockNumber
  }

  const transactionIndex = getNumericValue(transfer, 'transactionIndex', 'logIndex')
  if (transactionIndex !== null) {
    return transactionIndex
  }

  return 0
}

function getNumericValue(record: Record<string, unknown>, ...keys: string[]): number | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value
    }

    if (typeof value === 'string') {
      const normalizedValue = value.trim()
      if (!normalizedValue) {
        continue
      }

      const parsedAsNumber = Number(normalizedValue)
      if (Number.isFinite(parsedAsNumber)) {
        return parsedAsNumber
      }

      const parsedAsDate = Date.parse(normalizedValue)
      if (!Number.isNaN(parsedAsDate)) {
        return parsedAsDate
      }
    }
  }

  return null
}

function mapTransferToTransaction(
  transfer: Record<string, unknown>,
  normalizedAddress: string,
  index: number,
): Transaction | null {
  const from = getStringValue(
    transfer,
    'from',
    'fromAddress',
    'sender',
  ).toLowerCase()
  const to = getStringValue(
    transfer,
    'to',
    'toAddress',
    'recipient',
  ).toLowerCase()

  if (from !== normalizedAddress && to !== normalizedAddress) {
    return null
  }

  const type: Transaction['type'] = from === normalizedAddress ? 'sent' : 'received'
  const rawAmount = sanitizeAmount(getStringValue(transfer, 'amount', 'value', 'tokenAmount'))
  const displayAmount = type === 'sent' ? `-${rawAmount}` : `+${rawAmount}`
  const token = getStringValue(transfer, 'tokenSymbol', 'symbol', 'token') || 'ETH'
  const fiatAmount = getStringValue(transfer, 'fiatAmount', 'amountUsd', 'usdValue') || '0.00'
  const fiatCurrency = getStringValue(transfer, 'fiatCurrency', 'currency') || 'USD'
  const network = getStringValue(transfer, 'network', 'chain') || 'Sepolia'
  const txHash = getStringValue(transfer, 'txHash', 'hash', 'transactionHash')
  const id = txHash ? `${txHash}:${index}` : `${type}:${index}`

  return {
    id,
    token,
    amount: displayAmount,
    fiatAmount,
    fiatCurrency,
    network,
    type,
  }
}

function sanitizeAmount(value: string): string {
  const normalizedValue = value.trim()
  if (!normalizedValue) {
    return '0'
  }

  const isNumeric = /^-?\d+(\.\d+)?$/.test(normalizedValue)
  return isNumeric ? normalizedValue : '0'
}

function getStringValue(record: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string') {
      return value
    }
    if (typeof value === 'number') {
      return value.toString()
    }
  }
  return ''
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
