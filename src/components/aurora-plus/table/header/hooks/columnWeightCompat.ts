export interface NormalizeColumnWeightConfigOptions {
  excludeIds?: string[]
  legacyThresholdFactor?: number
}

export interface NormalizeColumnWeightConfigResult {
  weights: Record<string, number>
  changed: boolean
  convertedLegacy: boolean
}

const isUsableWeight = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

const areWeightsEqual = (left: Record<string, number>, right: Record<string, number>) => {
  const leftKeys = Object.keys(left)
  const rightKeys = Object.keys(right)
  if (leftKeys.length !== rightKeys.length) return false

  return leftKeys.every((key) => key in right && left[key] === right[key])
}

export function normalizeColumnWeightConfig(
  defaultWeights: Record<string, number>,
  savedWeights: Record<string, number>,
  options: NormalizeColumnWeightConfigOptions = {}
): NormalizeColumnWeightConfigResult {
  const excludeIds = new Set(options.excludeIds ?? [])
  const legacyThresholdFactor = options.legacyThresholdFactor ?? 2
  const weightIds = Object.keys(defaultWeights).filter((id) => !excludeIds.has(id))
  const sanitizedSavedWeights = weightIds.reduce(
    (acc, id) => {
      const weight = savedWeights[id]
      if (isUsableWeight(weight)) {
        acc[id] = weight
      }
      return acc
    },
    {} as Record<string, number>
  )

  const savedWeightIds = Object.keys(sanitizedSavedWeights)
  const defaultWeightSum = savedWeightIds.reduce((sum, id) => sum + (defaultWeights[id] ?? 0), 0)
  const savedWeightSum = Object.values(sanitizedSavedWeights).reduce(
    (sum, weight) => sum + weight,
    0
  )
  const convertedLegacy =
    defaultWeightSum > 0 && savedWeightSum > defaultWeightSum * legacyThresholdFactor

  if (!convertedLegacy) {
    return {
      weights: sanitizedSavedWeights,
      changed: !areWeightsEqual(savedWeights, sanitizedSavedWeights),
      convertedLegacy: false,
    }
  }

  if (savedWeightSum <= 0) {
    return {
      weights: sanitizedSavedWeights,
      changed: !areWeightsEqual(savedWeights, sanitizedSavedWeights),
      convertedLegacy: false,
    }
  }

  const weights = savedWeightIds.reduce(
    (acc, id) => {
      acc[id] = ((sanitizedSavedWeights[id] ?? 0) / savedWeightSum) * defaultWeightSum
      return acc
    },
    {} as Record<string, number>
  )

  return {
    weights,
    changed: true,
    convertedLegacy: true,
  }
}
