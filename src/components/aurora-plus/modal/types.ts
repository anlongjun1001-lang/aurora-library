export interface ModalProps {
  /** 是否显示Modal */
  modelValue: boolean
  /** Modal标题 */
  title?: string
  /** 点击遮罩是否可关闭 */
  maskClosable?: boolean
  /** 是否显示遮罩 */
  showMask?: boolean
  /** 是否显示关闭按钮 */
  showCloseButton?: boolean
  /** Modal宽度，可以是字符串（如 '500px'）或数字（像素） */
  width?: string | number
  /** Modal高度，可以是字符串（如 '300px'）或数字（像素） */
  height?: string | number
  /** 头部自定义类名 */
  headerClass?: string
  /** 背景图片高度，可以是字符串（如 '300px'）或数字（像素） */
  backgroundImageHeight?: string | number
  /** 是否可拖拽 */
  draggable?: boolean
  /** 是否按 ESC 键关闭 */
  closeOnEscape?: boolean
  /** 自定义类名 */
  customClass?: string
}

export interface PopoverConfirmProps {
  /** 是否显示 */
  modelValue: boolean
  /** 鼠标 X 坐标 */
  mouseX?: number
  /** 鼠标 Y 坐标 */
  mouseY?: number
  /** 弹窗宽度 */
  width?: string | number
  /** X 轴偏移量 */
  offsetX?: number
  /** Y 轴偏移量 */
  offsetY?: number
  /** 是否按 ESC 关闭 */
  closeOnEscape?: boolean
  /** 是否点击外部关闭 */
  closeOnClickOutside?: boolean
  /** 自定义类名 */
  customClass?: string
}

export interface ModalEmits {
  /** 更新显示状态 */
  (e: 'update:modelValue', value: boolean): void
  /** 关闭事件 */
  (e: 'close'): void
  /** 打开事件 */
  (e: 'open'): void
}
