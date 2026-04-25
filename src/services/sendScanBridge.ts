let pendingRecipientAddress: string | null = null

export function setPendingScannedRecipientAddress(address: string) {
  pendingRecipientAddress = address
}

export function consumePendingScannedRecipientAddress(): string | null {
  const value = pendingRecipientAddress
  pendingRecipientAddress = null
  return value
}
