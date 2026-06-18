import { nextTick, type Ref } from 'vue'
import type { Header, Table } from '@tanstack/vue-table'

const DEFAULT_MIN_COLUMN_WEIGHT = 5

export interface UseAdjacentColumnResizeOptions {
  table: () => Table<any>
  getDefaultColumnWeights: () => Record<string, number>
  savedColumnWeights: Ref<Record<string, number>>
  getResizableWidth: () => number
  saveColumnWeights: (weights: Record<string, number>) => void
  startInteractionResize?: (event: MouseEvent | TouchEvent) => void
  finishInteractionResize?: () => void
  minColumnWeight?: number
  afterResize?: () => void
}

export interface UseAdjacentColumnResizeReturn {
  canResizeHeader: (header: Header<any, any>) => boolean
  handleHeaderResizeStart: (header: Header<any, any>, event: MouseEvent | TouchEvent) => void
  stopColumnResizeTracking: (finishInteraction?: boolean) => void
}

/**
 * 精确单轮分配压缩量到指定列。
 *
 * 从 `ids` 中筛选仍高于 `minWeight` 的列，按其超过 minWeight 的
 * "可让出空间"比例一次性精确分配 `amount`。最后一列用 `applied - distributed`
 * 吃掉浮点误差，但仍 clamp 到 `available` 防止低于 minWeight。
 *
 * @returns `{ nextWeights, applied }`，其中 `applied` 严格等于实际从 `ids`
 *          各列中移除的总量（`applied <= amount`）。
 */
function distributeCompression(
  ids: string[],
  weights: Record<string, number>,
  amount: number,
  minWeight: number
): { nextWeights: Record<string, number>; applied: number } {
  const nextWeights = { ...weights }
  const availableEntries = ids
    .map((id) => ({ id, available: Math.max(0, (weights[id] ?? 0) - minWeight) }))
    .filter((item) => item.available > 0.0001)

  const totalAvailable = availableEntries.reduce((sum, item) => sum + item.available, 0)
  const applied = Math.min(amount, totalAvailable)

  if (applied <= 0 || totalAvailable <= 0) {
    return { nextWeights, applied: 0 }
  }

  let distributed = 0
  for (const [i, entry] of availableEntries.entries()) {
    const { id, available } = entry
    const deduction =
      i === availableEntries.length - 1
        ? Math.min(available, applied - distributed)
        : Math.min(available, (applied * available) / totalAvailable)
    nextWeights[id] = (weights[id] ?? 0) - deduction
    distributed += deduction
  }

  return { nextWeights, applied }
}

export function useAdjacentColumnResize(
  options: UseAdjacentColumnResizeOptions
): UseAdjacentColumnResizeReturn {
  const minColumnWeight = options.minColumnWeight ?? DEFAULT_MIN_COLUMN_WEIGHT
  let columnResizeCleanup: (() => void) | null = null

  const hasConfiguredWeight = (id: string) => {
    const defaults = options.getDefaultColumnWeights()
    return id in defaults || id in options.savedColumnWeights.value
  }

  const getVisibleLeafColumnIds = () => {
    return options
      .table()
      .getVisibleLeafColumns()
      .map((column) => column.id)
  }

  const getResizeBaseWeights = () => ({
    ...options.getDefaultColumnWeights(),
    ...options.savedColumnWeights.value,
  })

  const getResizeClientX = (event: MouseEvent | TouchEvent) => {
    return event instanceof MouseEvent
      ? event.clientX
      : (event.touches[0]?.clientX ?? event.changedTouches[0]?.clientX ?? 0)
  }

  /**
   * 判断列是否具备显示 resize handle 的结构资格（纯结构性判断，不参与拖拽边界计算）。
   *
   * 职责：仅判断当前列是否有资格展示 resize handle，具体拖拽边界
   * 由 handleHeaderResizeStart 和 distributeCompression 通过 minColumnWeight
   * 独立保证。
   *
   * handle 显示条件（三者同时满足）：
   * 1. 当前列在可见 leaf columns 列表中；
   * 2. 当前列在 defaultWeights 或 savedColumnWeights 中配置了权重；
   * 3. 右侧至少存在一个同样配置了权重的 leaf column（排除最后一列）。
   *
   * 注：即使当前列已达 minColumnWeight，handle 仍然保留，保证用户可以向反方向拖拽恢复宽度。
   */
  const canResizeHeader = (header: Header<any, any>) => {
    const visibleIds = getVisibleLeafColumnIds()
    const currentIndex = visibleIds.indexOf(header.column.id)
    if (currentIndex < 0) return false
    if (!hasConfiguredWeight(header.column.id)) return false

    // 必须有至少一个右侧有配置权重的列（以此排除最后一列）
    return visibleIds.slice(currentIndex + 1).some((id) => hasConfiguredWeight(id))
  }

  const stopColumnResizeTracking = (finishInteraction = false) => {
    columnResizeCleanup?.()
    columnResizeCleanup = null

    if (finishInteraction) {
      options.finishInteractionResize?.()
    }
  }

  /**
   * 相邻列 resize 算法（增量式，严格权重守恒）：
   *
   * - resize 手柄始终在当前列右侧边界
   * - 向右拖（stepPx > 0）：当前列增宽，只压缩右侧可见 leaf columns
   * - 向左拖（stepPx < 0）：当前列变窄，释放宽度只增加到右侧可见 leaf columns
   * - 左侧列完全不改
   * - 权重严格守恒：当前列增减量 = 右侧列总减增量（浮点误差除外的精确守恒）
   * - 右侧所有列到 minColumnWeight 后右拖卡住
   * - 当前列到 minColumnWeight 后左拖卡住
   *
   * 增量式实现：每次 mousemove 只处理步进增量，累积跟踪 currentWeights。
   */
  const handleHeaderResizeStart = (header: Header<any, any>, event: MouseEvent | TouchEvent) => {
    const visibleIds = getVisibleLeafColumnIds()
    const currentId = header.column.id
    const currentIndex = visibleIds.indexOf(currentId)

    if (currentIndex < 0) return
    if (!hasConfiguredWeight(currentId)) return

    stopColumnResizeTracking(true)
    options.startInteractionResize?.(event)
    event.preventDefault()

    const totalWidth = options.getResizableWidth()
    const startWeights = getResizeBaseWeights()

    // 右侧有配置权重的列 id 列表（仅右侧，不含左侧）
    const rightIds = visibleIds.slice(currentIndex + 1).filter((id) => hasConfiguredWeight(id))

    const weightSum = visibleIds.reduce((sum, id) => sum + (startWeights[id] ?? 0), 0)
    if (weightSum <= 0) {
      stopColumnResizeTracking(true)
      return
    }

    const pxPerWeight = totalWidth / weightSum
    if (pxPerWeight <= 0) {
      stopColumnResizeTracking(true)
      return
    }

    // 增量式跟踪
    let lastClientX = getResizeClientX(event)
    let currentWeights: Record<string, number> = { ...startWeights }
    let latestWeights: Record<string, number> | null = null

    const handleResizeMove = (moveEvent: MouseEvent | TouchEvent) => {
      if (moveEvent.cancelable) {
        moveEvent.preventDefault()
      }

      const moveX = getResizeClientX(moveEvent)
      const stepPx = moveX - lastClientX
      lastClientX = moveX

      // 忽略微小移动避免抖动
      if (Math.abs(stepPx) < 0.5) return

      const stepWeight = stepPx / pxPerWeight

      if (stepWeight > 0) {
        // ===== 向右拖：当前列增宽，右侧列按可压缩空间比例压缩 =====
        const totalRightAvailable = rightIds.reduce(
          (sum, id) => sum + Math.max(0, (currentWeights[id] ?? 0) - minColumnWeight),
          0
        )

        if (totalRightAvailable > 0) {
          const clampedIncrease = Math.min(stepWeight, totalRightAvailable)

          // 使用多轮迭代分配确保尽可能完整分配压缩量
          const { nextWeights: compressedRight, applied } = distributeCompression(
            rightIds,
            currentWeights,
            clampedIncrease,
            minColumnWeight
          )

          const nextWeights = { ...compressedRight }
          // 关键：当前列只增加右侧列实际减少的量，保证权重严格守恒
          nextWeights[currentId] = (currentWeights[currentId] ?? 0) + applied

          currentWeights = nextWeights
        }
        // 没有可压缩空间 → 卡住（不更新 currentWeights）
      } else if (stepWeight < 0) {
        // ===== 向左拖：当前列变窄，释放宽度按比例分配给右侧列 =====
        const absStepWeight = Math.abs(stepWeight)
        const maxCurrentCanGive = Math.max(0, (currentWeights[currentId] ?? 0) - minColumnWeight)

        if (maxCurrentCanGive > 0) {
          const clampedDecrease = Math.min(absStepWeight, maxCurrentCanGive)
          const nextWeights = { ...currentWeights }

          // 按右侧列当前权重比例分配释放量（比例和为 1，权重守恒）
          const totalRightWeight = rightIds.reduce((sum, id) => sum + (currentWeights[id] ?? 0), 0)
          if (totalRightWeight > 0) {
            for (const id of rightIds) {
              const proportion = (currentWeights[id] ?? 0) / totalRightWeight
              nextWeights[id] = (currentWeights[id] ?? 0) + clampedDecrease * proportion
            }
          } else if (rightIds.length > 0) {
            // 右侧列权重全为 0，均分
            const perColumn = clampedDecrease / rightIds.length
            for (const id of rightIds) {
              nextWeights[id] = (nextWeights[id] ?? 0) + perColumn
            }
          }

          nextWeights[currentId] = (currentWeights[currentId] ?? 0) - clampedDecrease
          currentWeights = nextWeights
        }
        // 当前列已到 min → 卡住（不更新 currentWeights）
      } else {
        // stepWeight ≈ 0
        return
      }

      options.savedColumnWeights.value = currentWeights
      latestWeights = currentWeights
      if (options.afterResize) {
        void nextTick(options.afterResize)
      }
    }

    const handleResizeEnd = () => {
      if (latestWeights) {
        options.saveColumnWeights(latestWeights)
      }
      stopColumnResizeTracking(true)
    }

    document.addEventListener('mousemove', handleResizeMove)
    document.addEventListener('mouseup', handleResizeEnd, { once: true })
    document.addEventListener('touchmove', handleResizeMove, { passive: false })
    document.addEventListener('touchend', handleResizeEnd, { once: true })
    document.addEventListener('touchcancel', handleResizeEnd, { once: true })

    columnResizeCleanup = () => {
      document.removeEventListener('mousemove', handleResizeMove)
      document.removeEventListener('mouseup', handleResizeEnd)
      document.removeEventListener('touchmove', handleResizeMove)
      document.removeEventListener('touchend', handleResizeEnd)
      document.removeEventListener('touchcancel', handleResizeEnd)
    }
  }

  return {
    canResizeHeader,
    handleHeaderResizeStart,
    stopColumnResizeTracking,
  }
}
