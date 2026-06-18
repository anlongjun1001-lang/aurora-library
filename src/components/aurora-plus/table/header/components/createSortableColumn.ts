import { h } from 'vue'
import type { CellContext, ColumnDef } from '@tanstack/vue-table'
import SortableTableHeader from './SortableTableHeader.vue'
// 使用 iconfont 排序图标

export interface SortState {
  field: string | null
  desc: boolean | null
}

export interface ColumnMeta {
  align?: 'left' | 'center' | 'right'
  alignRight?: boolean
  title: string
  unit?: string
  [key: string]: any
}

export interface CreateSortableColumnOptions<T> {
  field: keyof T
  meta: ColumnMeta
  sortState: SortState | null
  onSortChange: (field: string | null, desc: boolean | null) => void
  size: number
  cellRenderer?: (info: CellContext<T, any>) => any
  customHeaderRender?: (props: { title: string; unit?: string }) => any
}

/**
 * 获取对齐方式
 * 优先级: meta.align > meta.alignRight > 默认左对齐
 */
export function getAlignment(meta: ColumnMeta): 'left' | 'center' | 'right' {
  if (meta.align) return meta.align
  if (meta.alignRight) return 'right'
  return 'left'
}

/**
 * 创建可排序的列配置
 * 返回的对象可以直接展开到 columnHelper.accessor 中
 */
export function createSortableColumn<T>(
  options: CreateSortableColumnOptions<T>
): Partial<ColumnDef<T, any>> {
  const { field, meta, sortState, onSortChange, size, cellRenderer } = options

  const alignment = getAlignment(meta)

  return {
    header: () =>
      h(SortableTableHeader, {
        field: String(field),
        title: meta.title,
        unit: meta.unit,
        align: alignment,
        sortState,
        onSortChange,
      }),
    cell: cellRenderer,
    size,
    meta: {
      ...meta,
      align: alignment,
    } as any,
  }
}

/**
 * 创建自定义表头的可排序列配置
 * 允许完全自定义标题渲染，同时保留排序功能
 *
 * 用于需要自定义标题内容（如添加帮助图标）的场景
 */
export function createSortableColumnWithCustomHeader<T>(
  options: CreateSortableColumnOptions<T> & {
    customRender: (props: { title: string; unit?: string }) => any
  }
): Partial<ColumnDef<T, any>> {
  const { field, meta, sortState, onSortChange, size, cellRenderer, customRender } = options

  const alignment = getAlignment(meta)
  const isSorted = sortState?.field === String(field)
  const isDesc = sortState?.desc === true
  const sortIconClass = isSorted ? 'icon-table-sort-asc' : null

  return {
    header: () =>
      h(
        'div',
        {
          class: 'flex items-center cursor-pointer select-none px-[8px] w-full h-full',
          style: {
            justifyContent:
              alignment === 'left' ? 'flex-start' : alignment === 'center' ? 'center' : 'flex-end',
            gap: '4px',
          },
          onClick: () => {
            if (!isSorted) {
              onSortChange(String(field), true)
            } else if (isDesc) {
              onSortChange(String(field), false)
            } else {
              onSortChange(null, null)
            }
          },
        },
        [
          // 右对齐时图标在左侧
          alignment === 'right' && sortIconClass
            ? h('i', {
                class: `iconfont ${sortIconClass} text-xs`,
                style: { flexShrink: '0' },
              })
            : null,
          // 自定义标题内容
          customRender({ title: meta.title, unit: meta.unit }),
          // 其他对齐时图标在右侧
          alignment !== 'right' && sortIconClass
            ? h('i', {
                class: `iconfont ${sortIconClass} text-xs`,
                style: { flexShrink: '0' },
              })
            : null,
        ]
      ),
    cell: cellRenderer,
    size,
    meta: {
      ...meta,
      align: alignment,
    } as any,
  }
}

/**
 * 创建不带排序功能的普通列配置（用于保持接口一致性）
 */
export function createColumn<T>(
  options: Omit<CreateSortableColumnOptions<T>, 'sortState' | 'onSortChange'>
): Partial<ColumnDef<T, any>> {
  const { meta, size, cellRenderer } = options

  return {
    header: meta.title,
    cell: cellRenderer,
    size,
    meta: meta as any,
  }
}
