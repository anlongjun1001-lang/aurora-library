export interface DateRangeValue {
  start: string | null
  end: string | null
}

export type DateRangePickerMode = 'range' | 'single'

export interface DateRangePickerProps {
  /** 选择模式：range=范围选择（默认），single=单时间选择 */
  mode?: DateRangePickerMode
  /** 当前值（range 模式下为 DateRangeValue，single 模式下 start 有值 end 为 null） */
  value?: DateRangeValue
  /** 占位符文本（range 模式传 [开始, 结束]，single 模式传字符串或单元素数组） */
  placeholder?: [string, string] | string
  /** 日期格式，支持 YYYY-MM-DD HH:mm:ss 或 YYYY-MM-DD HH:mm */
  dateFormat?: string
  /** 是否将日历弹层渲染到 body，用于避免滚动容器裁剪 */
  appendToBody?: boolean
}
