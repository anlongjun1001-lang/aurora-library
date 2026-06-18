/**
 * @deprecated 请使用 SortFilterHeaderCell 组件 + 列配置 meta 的方式
 * 新的方式通过 Template 渲染避免 VNode 重建，解决弹窗关闭问题
 * @see src/components/aurora-plus/table/header/SortFilterHeaderCell.vue
 */
import { h, type VNode } from 'vue'
import type { CellContext, Column, ColumnDef, HeaderContext } from '@tanstack/vue-table'
import SortFilterTableHeader from './SortFilterTableHeader.vue'
import type { SortState } from './SortFilterTableHeader.vue'
import type { TableSelectFilterOption } from '../../header-filter/CheckboxFilterContent.vue'

export type { SortState, TableSelectFilterOption }

export interface ColumnMeta {
  align?: 'left' | 'center' | 'right'
  alignRight?: boolean
  title: string
  unit?: string
  [key: string]: any
}

export interface CreateSortFilterColumnOptions<T> {
  // ========== 基础配置 ==========
  field: keyof T
  meta: ColumnMeta
  size: number

  // ========== 排序配置 ==========
  /** 是否启用排序，默认为true */
  sortable?: boolean
  sortState?: SortState | null
  onSortChange?: (field: string | null, desc: boolean | null) => void

  // ========== 筛选配置 ==========
  /** 是否启用筛选，默认为false */
  filterable?: boolean
  /** 当前是否有筛选值（控制图标颜色） */
  hasFilterValue?: boolean
  /** 筛选弹窗打开状态（支持 v-model） */
  filterOpenState?: boolean
  /** 筛选弹窗状态变更回调 */
  onUpdateFilterOpen?: (value: boolean) => void
  /** 筛选弹窗内容渲染函数 */
  filterContent?: (props: { field: string; close: () => void; column: Column<T> }) => VNode

  // ========== 自定义渲染 ==========
  cellRenderer?: (info: CellContext<T, any>) => any
  /** 标题额外内容渲染函数（如帮助图标） */
  titleExtra?: () => VNode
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
 * 创建支持排序和筛选的列配置
 * 返回的对象可以直接展开到 columnHelper.accessor 中
 *
 * @example
 * // 仅排序
 * columnHelper.accessor('field', {
 *   ...createSortFilterColumn({
 *     field: 'field',
 *     meta: { title: '标题' },
 *     sortState,
 *     onSortChange,
 *     size: 100
 *   })
 * })
 *
 * // 排序 + 筛选
 * columnHelper.accessor('field', {
 *   ...createSortFilterColumn({
 *     field: 'field',
 *     meta: { title: '标题' },
 *     sortState,
 *     onSortChange,
 *     size: 100,
 *     filterable: true,
 *     hasFilterValue: true,
 *     filterContent: ({ close }) => h(CheckboxFilterContent, {
 *       options: [...],
 *       onConfirm: (selected) => { ...; close() }
 *     })
 *   })
 * })
 */
export function createSortFilterColumn<T>(
  options: CreateSortFilterColumnOptions<T>
): Partial<ColumnDef<T, any>> {
  const {
    field,
    meta,
    size,
    sortable = true,
    sortState,
    onSortChange,
    filterable = false,
    hasFilterValue = false,
    filterOpenState,
    onUpdateFilterOpen,
    filterContent,
    cellRenderer,
    titleExtra,
  } = options

  const alignment = getAlignment(meta)

  return {
    header: ({ column }: HeaderContext<T, any>) => {
      // 构建slots对象
      const slots: Record<string, any> = {}

      // 筛选内容插槽
      if (filterable && filterContent) {
        slots['filter-content'] = ({ close }: { close: () => void }) => {
          return filterContent({
            field: String(field),
            close,
            column,
          })
        }
      }

      // 标题额外内容插槽
      if (titleExtra) {
        slots['title-extra'] = titleExtra
      }

      // 使用 SortFilterTableHeader 组件
      return h(
        SortFilterTableHeader,
        {
          field: String(field),
          title: meta.title,
          unit: meta.unit,
          align: alignment,
          sortable,
          sortState,
          onSortChange,
          filterable,
          hasFilterValue,
          modelValue: filterOpenState,
          'onUpdate:modelValue': onUpdateFilterOpen,
        },
        slots
      )
    },
    cell: cellRenderer,
    size,
    meta: {
      ...meta,
      align: alignment,
    } as any,
  }
}

/**
 * 创建不带排序和筛选功能的普通列配置（用于保持接口一致性）
 */
export function createColumn<T>(
  options: Omit<
    CreateSortFilterColumnOptions<T>,
    'sortState' | 'onSortChange' | 'hasFilterValue' | 'filterContent'
  > & { sortable?: boolean; filterable?: boolean }
): Partial<ColumnDef<T, any>> {
  const { field, meta, size, cellRenderer, sortable = false, filterable = false } = options

  const alignment = getAlignment(meta)

  return {
    header: () =>
      h(SortFilterTableHeader, {
        field: String(field),
        title: meta.title,
        unit: meta.unit,
        align: alignment,
        sortable,
        filterable,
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
 * 向后兼容：保留旧的函数名作为别名
 * @deprecated 请使用 createSortFilterColumn
 */
export const createSortableColumn = createSortFilterColumn
