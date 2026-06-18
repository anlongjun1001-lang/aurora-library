import { describe, test, expect, vi } from 'vitest'
import { ref } from 'vue'
import {
  useAdjacentColumnResize,
  type UseAdjacentColumnResizeOptions,
} from './useAdjacentColumnResize'

/**
 * 构造最小的 Column mock，只提供 `.id` 属性用于权重查找。
 */
function createColumnMock(id: string) {
  return { id } as unknown as { id: string }
}

interface OptionsOverrides {
  defaultWeights?: Record<string, number>
  savedWeights?: Record<string, number>
  minColumnWeight?: number
}

/**
 * 创建完整的 options 并初始化 hook 实例。
 * 通过 innerColumnIds 数组控制 table().getVisibleLeafColumns() 的返回结果。
 */
function createHook(columnIds: string[], overrides: OptionsOverrides = {}) {
  const innerColumnIds = [...columnIds]

  const tableMock = {
    getVisibleLeafColumns: vi.fn(() => innerColumnIds.map(createColumnMock)),
  }

  // 允许测试动态修改 visible columns
  const setVisibleColumns = (ids: string[]) => {
    innerColumnIds.length = 0
    innerColumnIds.push(...ids)
  }

  const options: UseAdjacentColumnResizeOptions = {
    table: () => tableMock as unknown as ReturnType<UseAdjacentColumnResizeOptions['table']>,
    getDefaultColumnWeights: () => overrides.defaultWeights ?? {},
    savedColumnWeights: ref(overrides.savedWeights ?? {}),
    getResizableWidth: () => 800,
    saveColumnWeights: vi.fn(),
    minColumnWeight: overrides.minColumnWeight,
  }

  const hook = useAdjacentColumnResize(options)

  return { hook, options, setVisibleColumns }
}

// 构造最小 Header mock：canResizeHeader 只访问 header.column.id
function headerOf(id: string) {
  return { column: { id } } as Parameters<
    ReturnType<typeof createHook>['hook']['canResizeHeader']
  >[0]
}

// ============================================================
// canResizeHeader 测试
// ============================================================

describe('useAdjacentColumnResize - canResizeHeader', () => {
  describe('结构性判断：列是否具备显示 resize handle 的资格', () => {
    test('非最后一列已到最小权重但右侧有配置列时仍返回 true', () => {
      const { hook } = createHook(['col_a', 'col_b', 'col_c'], {
        defaultWeights: { col_a: 5, col_b: 6, col_c: 7 },
        savedWeights: { col_a: 5 },
        minColumnWeight: 5,
      })

      // col_a 当前权重 = 5（达到 min），但右侧有 col_b (6) 和 col_c (7) 可配置
      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(true)
    })

    test('当前列与右侧列都到最小权重时仍返回 true', () => {
      const { hook } = createHook(['col_a', 'col_b', 'col_c'], {
        defaultWeights: { col_a: 5, col_b: 5, col_c: 5 },
        savedWeights: {},
        minColumnWeight: 5,
      })

      // col_a = 5，col_b = 5，col_c = 5 全部到 min，但 handle 仍应存在
      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(true)
    })

    test('中间列已到最小权重时仍返回 true', () => {
      const { hook } = createHook(['col_a', 'col_b', 'col_c'], {
        defaultWeights: { col_a: 5, col_b: 5, col_c: 10 },
        savedWeights: {},
        minColumnWeight: 5,
      })

      // col_b 已到 min 但右侧还有 col_c，应有 handle
      expect(hook.canResizeHeader(headerOf('col_b'))).toBe(true)
    })
  })

  describe('最后一列不显示 resize handle', () => {
    test('visible leaf columns 最后一列返回 false', () => {
      const { hook } = createHook(['col_a', 'col_b', 'col_c'], {
        defaultWeights: { col_a: 10, col_b: 10, col_c: 10 },
      })

      // col_c 是最后一个 leaf column，右侧无配置权重列
      expect(hook.canResizeHeader(headerOf('col_c'))).toBe(false)
    })

    test('仅有一列时返回 false', () => {
      const { hook } = createHook(['col_only'], {
        defaultWeights: { col_only: 10 },
      })

      expect(hook.canResizeHeader(headerOf('col_only'))).toBe(false)
    })
  })

  describe('未配置权重的列不显示 handle', () => {
    test('当前列不在 defaultWeights 和 savedWeights 中时返回 false', () => {
      const { hook } = createHook(['col_a', 'col_b'], {
        defaultWeights: { col_b: 10 },
      })

      // col_a 不在权重配置中
      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(false)
    })

    test('当前列仅在 savedColumnWeights 中时返回 true', () => {
      const { hook } = createHook(['col_a', 'col_b'], {
        defaultWeights: { col_b: 10 },
        savedWeights: { col_a: 8 },
      })

      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(true)
    })
  })

  describe('右侧无可配置权重列时不显示 handle', () => {
    test('当前列有配置但右侧列都无配置时返回 false', () => {
      const { hook } = createHook(['col_a', 'col_b', 'col_c'], {
        defaultWeights: { col_a: 10 },
        // col_b, col_c 未配置权重
      })

      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(false)
    })

    test('当前列有配置且右侧至少有一个配置列时返回 true', () => {
      const { hook } = createHook(['col_a', 'col_b', 'col_c'], {
        defaultWeights: { col_a: 10, col_c: 10 },
        // col_b 未配置，但 col_c 在右侧且已配置
      })

      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(true)
    })
  })

  describe('分组表头 leaf 列场景', () => {
    test('visible leaf columns 模拟分组表头，非最后 leaf 列返回 true', () => {
      const { hook, setVisibleColumns } = createHook(['col_a', 'col_b', 'col_c', 'col_d'], {
        defaultWeights: { col_a: 5, col_b: 5, col_c: 10, col_d: 10 },
        minColumnWeight: 5,
      })

      // 模拟分组表头下 4 个 leaf 列
      // col_a 已到 min、右侧有配置列 → true
      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(true)

      // col_b 已到 min、右侧有配置列 → true
      expect(hook.canResizeHeader(headerOf('col_b'))).toBe(true)

      // col_c 非最后 leaf 列，右侧有 col_d → true
      expect(hook.canResizeHeader(headerOf('col_c'))).toBe(true)

      // col_d 是最后一列 → false
      expect(hook.canResizeHeader(headerOf('col_d'))).toBe(false)

      // 动态切换 visible columns 模拟分组变化
      setVisibleColumns(['col_a', 'col_b', 'col_c', 'col_d'])
      expect(hook.canResizeHeader(headerOf('col_a'))).toBe(true)
      expect(hook.canResizeHeader(headerOf('col_d'))).toBe(false)
    })

    test('group header id 不在 visible leaf columns 中时返回 false', () => {
      const { hook } = createHook(['col_a', 'col_b'], {
        defaultWeights: { col_a: 10, col_b: 10 },
      })

      // 'group_1' 是分组表头 id，不在 leaf columns 中
      expect(hook.canResizeHeader(headerOf('group_1'))).toBe(false)
    })
  })
})
