import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue'
import { isEqual as lodashIsEqual } from 'lodash-es'
import { useSubscription, wsClient, type WebSocketEnvelope, type CleanupEvent } from '@/utils/websocket'

// ============ 类型定义（API 保持不变） ============

/** 排序字段类型 */
export type SortFieldType = 'date' | 'number' | 'string'

/** 排序字段配置 */
export interface SortFieldConfig<T> {
  /** 字段名 */
  field: keyof T
  /** 字段类型 */
  type: SortFieldType
  /** 是否降序（默认 true） */
  desc?: boolean
}

/** 比较函数类型 */
export type CompareFunction<T> = (a: T, b: T) => number

/** 配置选项 */
export interface UseWebSocketTableDataOptions<T> {
  // ----- WebSocket 配置 -----
  subscriptionTopic: string
  filterRequestTopic: string
  pushDataType: string
  deleteDataType: string
  filterResponseType: string

  // ----- HTTP 配置 -----
  fetchData: (params: any) => Promise<T[]>
  buildParams: (offset: number, limit: number) => any

  // ----- 排序配置（二选一） -----
  sortFields?: SortFieldConfig<T>[]
  customCompare?: CompareFunction<T>

  // ----- 数据比较配置 -----
  idField: keyof T
  isEqual?: (a: T, b: T) => boolean
  /**
   * 可见字段列表：只在这些字段变化时才触发响应式更新
   * 不在列表中的字段变更将被静默原地更新（Object.assign），不触发 tableData.value.slice()
   * 不传或传空数组表示所有字段变更都触发更新（保持旧行为）
   */
  visibleFields?: (keyof T)[]

  // ----- 分页配置 -----
  pageSize?: number

  // ----- 可选配置 -----
  enablePendingQueue?: boolean

  // ----- 错误处理回调 -----
  onSendError?: (error: Error, params: any) => void
  onFetchError?: (error: Error, params: any) => void
  onWebSocketError?: (error: any, envelope: any) => void
  onProcessError?: (error: Error, operation: string, data: any) => void

  // ----- 清理事件 -----
  cleanupEvents?: CleanupEvent[]
  cleanupTimeoutMs?: number
}

/** 返回值 */
export interface UseWebSocketTableDataReturn<T> {
  // ----- 数据状态 -----
  tableData: Ref<T[]>
  isLoading: Ref<boolean>
  hasMore: Ref<boolean>
  pendingCount: Ref<number>

  // ----- 操作方法 -----
  loadData: (offset?: number) => Promise<void>
  reloadData: () => Promise<void>
  refreshData: () => Promise<void>
  clearData: () => void
  sendFilterRequest: () => Promise<void>
  handlePushItem: (item: T) => void
  handleDeleteItems: (ids: string[]) => void
  updatePartialPushData: (item: T, fieldsToUpdate: (keyof T)[]) => void
  updateSortFields: (sortFields: SortFieldConfig<T>[]) => void
  updateCustomCompare: (compare: CompareFunction<T>) => void
}

// ============ 内部：排序策略模式 ============

/** 排序值比较策略接口 */
interface SortStrategy {
  compare(a: unknown, b: unknown): number
}

class NumberSortStrategy implements SortStrategy {
  compare(a: unknown, b: unknown): number {
    const na = Number(a)
    const nb = Number(b)
    if (Number.isNaN(na) || Number.isNaN(nb)) return 0
    return na - nb
  }
}

class StringSortStrategy implements SortStrategy {
  compare(a: unknown, b: unknown): number {
    return String(a).localeCompare(String(b))
  }
}

class DateSortStrategy implements SortStrategy {
  compare(a: unknown, b: unknown): number {
    const da = this.toTimestamp(a)
    const db = this.toTimestamp(b)
    if (da === null || db === null) return 0
    return da - db
  }

  private toTimestamp(v: unknown): number | null {
    if (v instanceof Date) return v.getTime()
    if (typeof v === 'number') return v
    if (typeof v === 'string') {
      const ts = new Date(v).getTime()
      return Number.isNaN(ts) ? null : ts
    }
    return null
  }
}

/** 排序策略注册中心 */
class SortStrategyRegistry {
  private strategies = new Map<string, SortStrategy>()

  constructor() {
    this.strategies.set('number', new NumberSortStrategy())
    this.strategies.set('string', new StringSortStrategy())
    this.strategies.set('date', new DateSortStrategy())
  }

  resolve(type: string): SortStrategy {
    return this.strategies.get(type) ?? this.strategies.get('string')!
  }
}

const sortStrategyRegistry = new SortStrategyRegistry()

// ============ 内部：加载状态机 ============

enum LoadState {
  IDLE = 'idle',
  LOADING = 'loading',
  LOADED = 'loaded',
  ERROR = 'error',
}

/** 加载状态机 — 集中管理 isLoading，消除分散设置 */
class LoadStateMachine {
  private _state: LoadState = LoadState.IDLE
  private _isLoadingRef: Ref<boolean>

  constructor(isLoadingRef: Ref<boolean>) {
    this._isLoadingRef = isLoadingRef
  }

  get state(): LoadState {
    return this._state
  }

  get isLoading(): boolean {
    return this._state === LoadState.LOADING
  }

  canLoad(): boolean {
    return this._state !== LoadState.LOADING
  }

  startLoading(): void {
    this.transition(LoadState.LOADING)
  }

  finishLoading(): void {
    this.transition(LoadState.LOADED)
  }

  setError(): void {
    this.transition(LoadState.ERROR)
  }

  setIdle(): void {
    this.transition(LoadState.IDLE)
  }

  private transition(next: LoadState): void {
    this._state = next
    this._isLoadingRef.value = next === LoadState.LOADING
  }
}

// ============ 内部：工具函数 ============

/** 日志前缀常量 */
const LOG_PREFIX = '[useWebSocketTableData]'

/**
 * 类型守卫：将 unknown 错误值安全转换为 Error 对象
 */
function toError(value: unknown): Error {
  if (value instanceof Error) return value
  if (typeof value === 'string') return new Error(value)
  return new Error(String(value) || 'Unknown error')
}

/**
 * 获取对象的 ID 值（修复对 undefined 的处理）
 */
function getIdValue<T>(item: T, idField: keyof T): string {
  const value = item[idField]
  if (value === null || value === undefined) return ''
  return String(value)
}

/**
 * 根据排序字段配置生成比较函数（内部使用策略模式）
 */
function createCompareFunction<T>(sortFields: SortFieldConfig<T>[]): CompareFunction<T> {
  return (a: T, b: T): number => {
    for (const config of sortFields) {
      const valueA = a[config.field]
      const valueB = b[config.field]
      const strategy = sortStrategyRegistry.resolve(config.type)
      let comparison = strategy.compare(valueA, valueB)
      if (config.desc !== false) {
        comparison = -comparison
      }
      if (comparison !== 0) return comparison
    }
    return 0
  }
}

// ============ 主 Hook ============

export function useWebSocketTableData<T>(
  options: UseWebSocketTableDataOptions<T>
): UseWebSocketTableDataReturn<T> {
  const {
    subscriptionTopic,
    filterRequestTopic,
    pushDataType,
    deleteDataType,
    filterResponseType,
    fetchData,
    buildParams,
    sortFields: initialSortFields,
    customCompare: initialCustomCompare,
    idField,
    isEqual = lodashIsEqual,
    pageSize = 30,
    enablePendingQueue = true,
    onSendError,
    onFetchError,
    onWebSocketError,
    onProcessError,
    cleanupEvents,
    cleanupTimeoutMs,
    visibleFields
  } = options

  // FIX: 排序配置使用响应式 ref（原代码使用 let 非响应式）
  const currentSortFields = ref<SortFieldConfig<T>[] | undefined>(initialSortFields) as Ref<SortFieldConfig<T>[] | undefined>
  const currentCustomCompare = ref<CompareFunction<T> | undefined>(initialCustomCompare) as Ref<CompareFunction<T> | undefined>

  // 当前生效的比较函数（computed 保证响应式追踪）
  const currentCompareFunction = computed<CompareFunction<T> | null>(() => {
    if (currentCustomCompare.value) return currentCustomCompare.value
    if (currentSortFields.value && currentSortFields.value.length > 0) {
      return createCompareFunction(currentSortFields.value)
    }
    return null
  })

  // ============ 状态 ============
  const tableData = ref<T[]>([]) as Ref<T[]>
  const hasMore = ref(true)
  const pendingPushes = ref<T[]>([]) as Ref<T[]>
  const pendingCount = computed(() => pendingPushes.value.length)

  // FIX: 使用状态机集中管理 isLoading
  const isLoading = ref(false)
  const stateMachine = new LoadStateMachine(isLoading)

  // 哨兵行（用于分页边界判断）
  const sentinelRow = ref<T | null>(null)

  // 最后使用的筛选参数
  const lastFilterParams = ref<any>(null)

  // 是否已完成至少一次数据加载
  const hasLoadedOnce = ref(false)

  // FIX: 竞态条件防护 — reload 世代计数器
  const reloadGeneration = ref(0)

  // FIX: Promise 锁 — 防止并发加载
  let loadPromise: Promise<void> | null = null

  // 内存安全：标记组件是否已卸载
  const isDisposed = ref(false)

  // 微任务批量合并：同一微任务内的多次数组变更合并为一次 slice 调用
  let _pendingSlice = false

  const _scheduleSlice = (): void => {
    if (_pendingSlice) return
    _pendingSlice = true
    Promise.resolve().then(() => {
      _pendingSlice = false
      if (isDisposed.value) return
      tableData.value = tableData.value.slice()
    })
  }

  // 重连冷却期
  let lastReconnectReloadTime = 0
  const RECONNECT_RELOAD_COOLDOWN = 5000

  // 哨兵行数量常量（pageSize 条展示数据 + 1 条哨兵行）
  const FETCH_LIMIT = pageSize + 1

  // ============ 排序相关 ============

  const compareBySort = (a: T, b: T): number => {
    const cmpFn = currentCompareFunction.value
    if (!cmpFn) {
      throw new Error('必须提供 sortFields 或 customCompare 配置')
    }
    return cmpFn(a, b)
  }

  /**
   * 二分查找插入位置（与排序逻辑解耦）
   */
  const findInsertIndex = (item: T): number => {
    // FIX: 使用 FETCH_LIMIT 替代魔法数字 31
    if (tableData.value.length < FETCH_LIMIT) {
      let left = 0
      let right = tableData.value.length

      while (left < right) {
        const mid = Math.floor((left + right) / 2)
        const midItem = tableData.value[mid]
        if (midItem && compareBySort(item, midItem) < 0) {
          right = mid
        } else {
          left = mid + 1
        }
      }

      return left
    }

    if (sentinelRow.value && compareBySort(item, sentinelRow.value) >= 0) {
      return -1 // 在哨兵行之后，丢弃
    }

    let left = 0
    let right = tableData.value.length

    while (left < right) {
      const mid = Math.floor((left + right) / 2)
      const midItem = tableData.value[mid]
      if (midItem && compareBySort(item, midItem) < 0) {
        right = mid
      } else {
        left = mid + 1
      }
    }

    return left
  }

  // ============ 数据处理 ============

  /**
   * 处理 HTTP 响应数据
   */
  const handleHttpResponse = async (filterParams: any = undefined) => {
    const params = filterParams || lastFilterParams.value

    if (!params) {
      console.error(`${LOG_PREFIX} 未找到筛选条件`)
      stateMachine.finishLoading()
      return
    }

    try {
      const data = await fetchData(params)

      if (!data || data.length === 0) {
        hasMore.value = false
        stateMachine.finishLoading()
        hasLoadedOnce.value = true
        if (enablePendingQueue) {
          processPendingPushes()
        }
        return
      }

      const offset = tableData.value.length

      if (offset === 0) {
        // 首次请求
        if (data.length === FETCH_LIMIT) {
          tableData.value = data.slice(0, -1)
        } else {
          tableData.value = [...data]
        }
        sentinelRow.value = data[data.length - 1]
      } else {
        // 后续请求
        const existingIds = new Set(tableData.value.map(item => getIdValue(item, idField)))

        if (data.length === pageSize) {
          // 交换哨兵行
          if (sentinelRow.value) {
            const insertIndex = findInsertIndex(sentinelRow.value)
            if (insertIndex >= 0) {
              tableData.value.splice(insertIndex, 0, sentinelRow.value)
            }
          }
          const newData = data.slice(0, -1).filter(item => !existingIds.has(getIdValue(item, idField)))
          tableData.value = [...tableData.value, ...newData]
        } else {
          const uniqueData = data.filter(item => !existingIds.has(getIdValue(item, idField)))
          tableData.value = [...tableData.value, ...uniqueData]
        }

        if (data.length > 0) {
          sentinelRow.value = data[data.length - 1]
        }
      }

      stateMachine.finishLoading()
      hasLoadedOnce.value = true

      if (enablePendingQueue) {
        processPendingPushes()
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 获取数据失败:`, error)
      stateMachine.finishLoading()
      onFetchError?.(toError(error), params)
    }
  }

  /**
   * 插入推送数据
   */
  const insertPushData = (item: T) => {
    try {
      const existingIndex = tableData.value.findIndex(
        (oldItem) => getIdValue(oldItem, idField) === getIdValue(item, idField)
      )

      if (existingIndex !== -1) {
        const oldItem = tableData.value[existingIndex]!
        if (isEqual(oldItem, item)) {
          return
        }

        // 前置过滤：只变更非可见字段时，静默原地更新，不触发 tableData.slice() 和后续链路重建
        if (visibleFields && visibleFields.length > 0) {
          const hasVisibleChange = visibleFields.some(
            field => !isEqual((oldItem as any)[field], (item as any)[field])
          )
          if (!hasVisibleChange) {
            Object.assign(oldItem, item)
            return
          }
        }

        // 检查排序字段是否变化
        let sortPositionChanged = true
        const sfs = currentSortFields.value
        if (sfs && sfs.length > 0) {
          sortPositionChanged = false
          for (const sf of sfs) {
            if ((oldItem as any)[sf.field] !== (item as any)[sf.field]) {
              sortPositionChanged = true
              break
            }
          }
        }

        if (!sortPositionChanged) {
          Object.assign(oldItem, item)
          _scheduleSlice()
          return
        }

        tableData.value.splice(existingIndex, 1)
      }

      const insertIndex = findInsertIndex(item)

      if (insertIndex >= 0) {
        tableData.value.splice(insertIndex, 0, item)
        _scheduleSlice()

        // FIX: 使用 FETCH_LIMIT 替代魔法数字
        if (tableData.value.length < FETCH_LIMIT) {
          if (!sentinelRow.value || compareBySort(item, sentinelRow.value) < 0) {
            sentinelRow.value = item
            hasMore.value = true
          }
        }
      } else if (existingIndex !== -1 && insertIndex === -1) {
        tableData.value.splice(existingIndex, 0, item)
        _scheduleSlice()
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 插入推送数据失败:`, error)
      onProcessError?.(toError(error), 'insertPushData', item)
    }
  }

  /**
   * 增量更新推送数据 — 只更新指定字段，保留其他字段不变
   */
  const updatePartialPushData = (item: T, fieldsToUpdate: (keyof T)[]) => {
    try {
      const existingIndex = tableData.value.findIndex(
        (oldItem) => getIdValue(oldItem, idField) === getIdValue(item, idField)
      )

      if (existingIndex === -1) return

      const existingItem = tableData.value[existingIndex]!

      // 检测排序字段是否变更
      const sfs = currentSortFields.value
      let sortFieldChanged = false
      if (sfs && sfs.length > 0) {
        for (const sf of sfs) {
          if (fieldsToUpdate.includes(sf.field) && (existingItem as any)[sf.field] !== (item as any)[sf.field]) {
            sortFieldChanged = true
            break
          }
        }
      }

      if (sortFieldChanged) {
        // 排序字段变更：移除旧位置后重新插入
        tableData.value.splice(existingIndex, 1)
        const updated = { ...existingItem }
        for (const f of fieldsToUpdate) {
          (updated as any)[f] = (item as any)[f]
        }
        const insertIndex = findInsertIndex(updated)
        if (insertIndex >= 0) {
          tableData.value.splice(insertIndex, 0, updated)
        }
      } else {
        // 仅更新指定字段
        for (const field of fieldsToUpdate) {
          (existingItem as any)[field] = (item as any)[field]
        }
      }

      _scheduleSlice()
    } catch (error) {
      console.error(`${LOG_PREFIX} 增量更新推送数据失败:`, error)
      onProcessError?.(toError(error), 'updatePartialPushData', item)
    }
  }

  /**
   * 处理待处理队列
   */
  const processPendingPushes = () => {
    try {
      while (pendingPushes.value.length > 0) {
        const item = pendingPushes.value.shift() as T | undefined
        if (item) {
          insertPushData(item)
        }
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 处理待处理队列失败:`, error)
      onProcessError?.(toError(error), 'processPendingPushes', null)
    }
  }

  // ============ WebSocket 处理 ============

  /**
   * 处理推送数据
   */
  const handlePushData = (envelope: WebSocketEnvelope<T>) => {
    const item = envelope.payload as T

    // FIX: 修复条件判断 — 列表从未加载过时缓存到队列
    if (!sentinelRow.value && !hasLoadedOnce.value) {
      if (enablePendingQueue) {
        ;(pendingPushes.value as T[]).push(item)
      }
      return
    }

    insertPushData(item)
  }

  /**
   * 处理删除数据
   */
  const handleDeleteData = (envelope: WebSocketEnvelope<string[]>) => {
    try {
      const idList = envelope.payload
      let modified = false

      for (const id of idList) {
        const deleteIndex = tableData.value.findIndex(item => getIdValue(item, idField) === id)
        if (deleteIndex !== -1) {
          tableData.value.splice(deleteIndex, 1)
          modified = true
        }
      }

      if (modified) {
        _scheduleSlice()

        // FIX: 删除后正确更新 hasMore — 仅当数据量低于 pageSize 且此前 hasMore 为 false 时才保持 false
        // 如果此前 hasMore 为 true，删除不影响服务端是否还有更多数据
        if (tableData.value.length < FETCH_LIMIT) {
          sentinelRow.value = null
        }
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 处理删除数据失败:`, error)
      onProcessError?.(toError(error), 'handleDeleteData', envelope)
    }
  }

  /**
   * 处理筛选响应（FIX: 改进 ArrayBuffer 处理）
   */
  const handleFilterResponse = (envelope: WebSocketEnvelope<any>) => {
    try {
      const payload = envelope.payload
      let isSuccess = false

      if (typeof payload === 'string') {
        isSuccess = payload === 'success'
      } else if (payload instanceof ArrayBuffer) {
        const decoder = new TextDecoder()
        const text = decoder.decode(payload)
        isSuccess = text === 'success'
      } else if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        // 对象类型的 payload（如 { success: true } 等变体）
        isSuccess = payload.success === true || payload.code === 200 || payload.status === 'ok'
      }

      if (!isSuccess) {
        console.error(`${LOG_PREFIX} 响应数据格式错误:`, payload)
        stateMachine.finishLoading()
        onWebSocketError?.(new Error('响应数据格式错误'), envelope)
        return
      }

      handleHttpResponse()
    } catch (error) {
      console.error(`${LOG_PREFIX} 处理筛选响应失败:`, error)
      stateMachine.finishLoading()
      onWebSocketError?.(error, envelope)
    }
  }

  // ============ WebSocket 订阅 ============

  useSubscription(subscriptionTopic, (envelope: WebSocketEnvelope<any>) => {
    const { type } = envelope

    if (type === pushDataType) {
      handlePushData(envelope as WebSocketEnvelope<T>)
    } else if (type === deleteDataType) {
      handleDeleteData(envelope as WebSocketEnvelope<string[]>)
    } else if (type === filterResponseType) {
      handleFilterResponse(envelope)
    }
  }, { cleanupEvents, cleanupTimeoutMs })

  // ============ 重连刷新逻辑 ============

  const handleReconnected = () => {
    if (!hasLoadedOnce.value) return
    if (isDisposed.value) return

    const now = Date.now()
    if (now - lastReconnectReloadTime < RECONNECT_RELOAD_COOLDOWN) {
      console.log(`${LOG_PREFIX} Reconnected but in cooldown, skipping reload`)
      return
    }

    lastReconnectReloadTime = now
    console.log(`${LOG_PREFIX} Connection reconnected, reloading data...`)

    pendingPushes.value = []

    reloadData().catch((error) => {
      if (!isDisposed.value) {
        console.error(`${LOG_PREFIX} Reload after reconnect failed:`, toError(error).message)
      }
    })
  }

  onMounted(() => {
    wsClient.on('reconnected', handleReconnected as any)
  })

  onUnmounted(() => {
    isDisposed.value = true
    wsClient.off('reconnected', handleReconnected as any)
    // 清理进行中的 Promise 引用
    loadPromise = null
  })

  // ============ 公共方法 ============

  /**
   * 发送筛选请求
   * FIX: 使用状态机 canLoad 替代手动 isLoading 检查
   */
  const sendFilterRequest = async () => {
    if (!stateMachine.canLoad()) return

    try {
      const params = buildParams(0, FETCH_LIMIT)
      lastFilterParams.value = params

      await wsClient.send(filterRequestTopic, params)
    } catch (error) {
      console.error(`${LOG_PREFIX} 发送筛选请求失败:`, error)
      onSendError?.(toError(error), lastFilterParams.value)
    }
  }

  /**
   * 加载数据（支持分页）
   * FIX: 使用 Promise 锁防止并发 + 状态机管理加载状态
   */
  const loadData = async (offset: number = 0) => {
    if (!stateMachine.canLoad()) return

    // Promise 锁：如果已有加载进行中，返回现有 Promise
    if (loadPromise !== null) {
      return loadPromise
    }

    stateMachine.startLoading()

    const params = buildParams(offset, FETCH_LIMIT)
    lastFilterParams.value = params

    loadPromise = (async () => {
      try {
        if (offset === 0) {
          await wsClient.send(filterRequestTopic, params)
        } else {
          await handleHttpResponse(params)
        }
      } catch (error) {
        console.error(`${LOG_PREFIX} 发送请求失败:`, error)
        stateMachine.finishLoading()
        onSendError?.(toError(error), params)
      }
    })()

    try {
      await loadPromise
    } finally {
      loadPromise = null
    }
  }

  /**
   * 重新加载数据（清空后从头加载）
   * FIX: 使用世代计数器防止竞态
   */
  const reloadData = async () => {
    const generation = ++reloadGeneration.value

    tableData.value = []
    sentinelRow.value = null
    // 只有最新世代才清空队列
    if (generation === reloadGeneration.value) {
      pendingPushes.value = []
    }
    hasMore.value = true
    hasLoadedOnce.value = false

    await loadData(0)

    // FIX: 只有最新世代才处理待处理队列
    if (generation === reloadGeneration.value) {
      processPendingPushes()
    }
  }

  /**
   * 刷新当前数据（不清空，重新获取已加载的数据）
   * FIX: 改进数据替换逻辑，降低数据丢失风险
   */
  const refreshData = async () => {
    if (tableData.value.length === 0) {
      await reloadData()
      return
    }

    if (!stateMachine.canLoad()) return

    stateMachine.startLoading()

    const currentLength = tableData.value.length
    const params = buildParams(0, currentLength + 1)
    lastFilterParams.value = params

    try {
      const data = await fetchData(params)

      if (data && data.length > 0) {
        const existingIds = new Set(tableData.value.map(item => getIdValue(item, idField)))

        if (data.length >= currentLength) {
          tableData.value = data.slice(0, currentLength)
          sentinelRow.value = data[currentLength] || null
        } else {
          tableData.value = [...data]
          sentinelRow.value = data[data.length - 1] || null
          hasMore.value = false
        }

        // 插入新增的数据
        const newItems = data.filter(item => !existingIds.has(getIdValue(item, idField)))
        for (const item of newItems) {
          const insertIndex = findInsertIndex(item)
          if (insertIndex >= 0) {
            tableData.value.splice(insertIndex, 0, item)
          }
        }
      }

      stateMachine.finishLoading()
    } catch (error) {
      console.error(`${LOG_PREFIX} 刷新数据失败:`, error)
      stateMachine.finishLoading()
      onFetchError?.(toError(error), params)
    }
  }

  /**
   * 清除所有数据
   * FIX: 正确重置 hasLoadedOnce
   */
  const clearData = () => {
    tableData.value = []
    sentinelRow.value = null
    pendingPushes.value = []
    hasMore.value = true
    hasLoadedOnce.value = false
    stateMachine.setIdle()
    lastFilterParams.value = null
  }

  /**
   * 手动处理推送数据
   */
  const handlePushItem = (item: T) => {
    insertPushData(item)
  }

  /**
   * 手动处理删除数据
   */
  const handleDeleteItems = (ids: string[]) => {
    try {
      const newData = tableData.value.filter(item => !ids.includes(getIdValue(item, idField)))
      if (newData.length !== tableData.value.length) {
        tableData.value = newData

        // FIX: 删除后数据不足 FETCH_LIMIT 时清除哨兵行，但不强制设置 hasMore=false
        if (tableData.value.length < FETCH_LIMIT) {
          sentinelRow.value = null
        }
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 手动删除数据失败:`, error)
      onProcessError?.(toError(error), 'handleDeleteItems', ids)
    }
  }

  // ============ 动态更新排序配置（FIX: 使用 ref 保证响应式） ============

  const updateSortFields = (newSortFields: SortFieldConfig<T>[]) => {
    currentSortFields.value = newSortFields
    currentCustomCompare.value = undefined
  }

  const updateCustomCompare = (newCompare: CompareFunction<T>) => {
    currentCustomCompare.value = newCompare
    currentSortFields.value = undefined
  }

  // ============ 返回值（API 完全不变） ============

  return {
    tableData,
    isLoading,
    hasMore,
    pendingCount,

    loadData,
    reloadData,
    refreshData,
    clearData,
    sendFilterRequest,
    handlePushItem,
    handleDeleteItems,
    updatePartialPushData,
    updateSortFields,
    updateCustomCompare
  }
}

export default useWebSocketTableData
