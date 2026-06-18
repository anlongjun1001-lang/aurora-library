function getReceivedShape(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

function warnDirtyShape(context: string, value: unknown): void {
  console.warn('[AsyncCheckboxFilter] 异步选项响应结构异常，已按空数组处理', {
    context,
    receivedType: getReceivedShape(value),
  })
}

export function normalizeAsyncFilterList<T>(value: unknown, context: string): T[] {
  if (Array.isArray(value)) {
    return value as T[]
  }

  warnDirtyShape(context, value)
  return []
}

export function normalizeAsyncFilterRecords<T>(response: unknown, context: string): T[] {
  if (response !== null && typeof response === 'object') {
    return normalizeAsyncFilterList<T>(
      (response as { records?: unknown }).records,
      `${context}.records`
    )
  }

  warnDirtyShape(context, response)
  return []
}

export function normalizeAsyncFilterRecordEntries(
  response: unknown,
  context: string
): Array<[string, string]> {
  if (response !== null && typeof response === 'object' && !Array.isArray(response)) {
    return Object.entries(response as Record<string, unknown>).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string'
    )
  }

  warnDirtyShape(context, response)
  return []
}

export function filterAsyncFilterOptionsByKeyword<T extends { label: string }>(
  options: T[],
  keyword: string
): T[] {
  const normalizedKeyword = keyword.trim().toLowerCase()
  if (!normalizedKeyword) {
    return options
  }

  return options.filter((item) => item.label.toLowerCase().includes(normalizedKeyword))
}
