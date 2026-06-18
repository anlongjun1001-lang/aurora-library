<script setup lang="ts">
import { ref, watch, nextTick, computed, onMounted, onUnmounted } from 'vue'
import {
  CalendarRoot,
  CalendarGrid,
  CalendarGridHead,
  CalendarGridBody,
  CalendarHeadCell,
  CalendarCell,
  CalendarCellTrigger,
} from 'reka-ui'
// 使用 iconfont 图标库
import { parseDate, today, getLocalTimeZone } from '@internationalized/date'
import type { DateValue } from '@internationalized/date'
import AuroraButton from '@/components/aurora-plus/button/AuroraButton.vue'

/**
 * 日期范围值类型
 */
export interface DateRangeValue {
  start: string | null
  end: string | null
}

interface Props {
  /** 选择模式：range=范围选择（默认），single=单时间选择 */
  mode?: 'range' | 'single'
  /** 当前值 */
  value?: DateRangeValue
  /** 占位符文本（range 模式为 [开始, 结束]，single 模式为字符串） */
  placeholder?: [string, string] | string
  /** 日期格式，支持 YYYY-MM-DD HH:mm:ss 或 YYYY-MM-DD HH:mm */
  dateFormat?: string
  /** 是否将日历弹层渲染到 body，避免表格滚动容器裁剪 */
  appendToBody?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'range',
  value: () => ({ start: null, end: null }),
  placeholder: () => ['选择开始时间', '选择结束时间'],
  dateFormat: 'YYYY-MM-DD HH:mm:ss',
  appendToBody: false,
})

const emit = defineEmits<{
  (e: 'change', value: DateRangeValue): void
}>()

const localValue = ref<DateRangeValue>({
  start: props.value?.start || null,
  end: props.value?.end || null,
})

// 当前激活的输入（start 或 end）
const activeInput = ref<'start' | 'end'>('start')

// 控制日期选择器的显示/隐藏
const isPickerVisible = ref(false)

// 输入框引用
const startInputRef = ref<HTMLElement | null>(null)
const endInputRef = ref<HTMLElement | null>(null)

// 根据日期格式计算显示配置
const formatConfig = computed(() => {
  const format = props.dateFormat

  return {
    showDate: /YYYY|MM|DD/i.test(format),
    showHour: /HH|hh/.test(format),
    showMinute: /mm/.test(format),
    // 只有当格式中明确包含 :ss 或 :SS 时才显示秒
    showSecond: /:ss/i.test(format) || /:SS/i.test(format),
  }
})

// 时间选择器宽度（根据显示的列数调整）
const timePickerWidth = computed(() => {
  // 基础宽度 180px（对应2列：时分），每列 60px
  let columns = 0
  if (formatConfig.value.showHour) columns++
  if (formatConfig.value.showMinute) columns++
  if (formatConfig.value.showSecond) columns++
  return columns * 60
})

// 日历占位日期（控制当前显示的月份）
const calendarPlaceholder = ref<any>(today(getLocalTimeZone()))

// 日期值
const startDate = ref<any>(undefined)
const endDate = ref<any>(undefined)

// 时间值
const startTimeHour = ref('00')
const startTimeMinute = ref('00')
const startTimeSecond = ref('00')
const endTimeHour = ref('23')
const endTimeMinute = ref('59')
const endTimeSecond = ref('59')

// 时间列滚动容器引用
const hourListRef = ref<HTMLElement | null>(null)
const minuteListRef = ref<HTMLElement | null>(null)
const secondListRef = ref<HTMLElement | null>(null)

// picker 容器引用
const pickerRef = ref<HTMLElement | null>(null)

// 弹出方向（down: 向下，up: 向上）
const pickerDirection = ref<'down' | 'up'>('down')
const PICKER_HEIGHT = 400 // 估算的 picker 高度
const pickerPosition = ref({ left: 0, top: 0 })

const calculatePickerDirection = (inputEl: HTMLElement | null) => {
  if (!inputEl) return
  const rect = inputEl.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  pickerDirection.value = spaceBelow < PICKER_HEIGHT ? 'up' : 'down'
}

const updatePickerPosition = () => {
  if (!props.appendToBody) return
  const inputEl = activeInput.value === 'start' ? startInputRef.value : endInputRef.value
  if (!inputEl) return
  const rect = inputEl.getBoundingClientRect()
  pickerPosition.value = {
    left: rect.left,
    top: pickerDirection.value === 'up' ? rect.top - PICKER_HEIGHT - 4 : rect.bottom + 4,
  }
}

const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'))
const seconds = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'))

// 当前激活输入的时间值
const activeHour = computed(() =>
  activeInput.value === 'start' ? startTimeHour.value : endTimeHour.value
)
const activeMinute = computed(() =>
  activeInput.value === 'start' ? startTimeMinute.value : endTimeMinute.value
)
const activeSecond = computed(() =>
  activeInput.value === 'start' ? startTimeSecond.value : endTimeSecond.value
)

// 当前激活输入对应的日期（用于日历显示）
const currentCalendarDate = computed(() =>
  activeInput.value === 'start' ? startDate.value : endDate.value
)

// 输入框显示的时间字符串
const startDisplayStr = computed(() => {
  if (!startDate.value) return null
  let result = startDate.value.toString()
  if (formatConfig.value.showHour) {
    const timeParts = [startTimeHour.value]
    if (formatConfig.value.showMinute) {
      timeParts.push(startTimeMinute.value)
      if (formatConfig.value.showSecond) {
        timeParts.push(startTimeSecond.value)
      }
    }
    result += ' ' + timeParts.join(':')
  }
  return result
})

const endDisplayStr = computed(() => {
  if (!endDate.value) return null
  let result = endDate.value.toString()
  if (formatConfig.value.showHour) {
    const timeParts = [endTimeHour.value]
    if (formatConfig.value.showMinute) {
      timeParts.push(endTimeMinute.value)
      if (formatConfig.value.showSecond) {
        timeParts.push(endTimeSecond.value)
      }
    }
    result += ' ' + timeParts.join(':')
  }
  return result
})

// 日期禁用逻辑
const isDateDisabled = (date: DateValue): boolean => {
  // single 模式不需要范围限制
  if (props.mode === 'single') return false
  if (activeInput.value === 'start') {
    if (!endDate.value) return false
    return (date as any).compare(endDate.value) > 0
  } else {
    if (!startDate.value) return false
    return (date as any).compare(startDate.value) < 0
  }
}

// 检查是否为同一天
const isSameDay = computed(() => {
  if (!startDate.value || !endDate.value) return false
  return startDate.value.toString() === endDate.value.toString()
})

// 小时禁用逻辑
const isHourDisabled = (hour: string): boolean => {
  // single 模式不需要范围限制
  if (props.mode === 'single') return false
  if (!isSameDay.value) return false

  const hourNum = parseInt(hour)

  if (activeInput.value === 'start') {
    // 开始时间：小时不能大于结束时间的小时
    const endHourNum = parseInt(endTimeHour.value)
    return hourNum > endHourNum
  } else {
    // 结束时间：小时不能小于开始时间的小时
    const startHourNum = parseInt(startTimeHour.value)
    return hourNum < startHourNum
  }
}

// 分钟禁用逻辑
const isMinuteDisabled = (minute: string): boolean => {
  // single 模式不需要范围限制
  if (props.mode === 'single') return false
  if (!isSameDay.value) return false

  const startHourNum = parseInt(startTimeHour.value)
  const endHourNum = parseInt(endTimeHour.value)
  const minuteNum = parseInt(minute)

  if (activeInput.value === 'start') {
    // 开始时间：如果小时相同，分钟不能大于结束时间的分钟
    const startHour = parseInt(startTimeHour.value)
    if (startHour === endHourNum) {
      const endMinuteNum = parseInt(endTimeMinute.value)
      return minuteNum > endMinuteNum
    }
  } else {
    // 结束时间：如果小时相同，分钟不能小于开始时间的分钟
    const endHour = parseInt(endTimeHour.value)
    if (endHour === startHourNum) {
      const startMinuteNum = parseInt(startTimeMinute.value)
      return minuteNum < startMinuteNum
    }
  }

  return false
}

// 滚动时间列到指定值（滚动到中间位置）
const scrollToValue = (listRef: any, value: string) => {
  if (!listRef.value) return
  const item = listRef.value.querySelector(`[data-value="${value}"]`) as HTMLElement
  if (item) {
    const containerHeight = 260 // 容器高度
    const itemHeight = 30 // 项高度
    // 计算滚动位置，使选中项位于中间
    const scrollTop = item.offsetTop - containerHeight / 2 + itemHeight / 2
    listRef.value.scrollTop = Math.max(0, scrollTop)
  }
}

// 切换激活输入并同步日历/时间列
const setActiveInput = (which: 'start' | 'end') => {
  activeInput.value = which

  const date = which === 'start' ? startDate.value : endDate.value
  if (date) {
    calendarPlaceholder.value = date
  }

  // 计算弹出方向
  const inputEl = which === 'start' ? startInputRef.value : endInputRef.value
  calculatePickerDirection(inputEl)

  // 显示 picker
  isPickerVisible.value = true

  // 等 DOM 更新后滚动时间列到当前值
  nextTick(() => {
    updatePickerPosition()
    const h = which === 'start' ? startTimeHour.value : endTimeHour.value
    const m = which === 'start' ? startTimeMinute.value : endTimeMinute.value
    const s = which === 'start' ? startTimeSecond.value : endTimeSecond.value
    scrollToValue(hourListRef, h)
    scrollToValue(minuteListRef, m)
    scrollToValue(secondListRef, s)
  })
}

// single 模式打开选择器
const openSinglePicker = () => {
  activeInput.value = 'start'
  if (startDate.value) {
    calendarPlaceholder.value = startDate.value
  }
  calculatePickerDirection(startInputRef.value)
  isPickerVisible.value = true
  nextTick(() => {
    updatePickerPosition()
    scrollToValue(hourListRef, startTimeHour.value)
    scrollToValue(minuteListRef, startTimeMinute.value)
    scrollToValue(secondListRef, startTimeSecond.value)
  })
}

// 年份导航
const prevYear = () => {
  calendarPlaceholder.value = calendarPlaceholder.value.subtract({ years: 1 })
}
const nextYear = () => {
  calendarPlaceholder.value = calendarPlaceholder.value.add({ years: 1 })
}

// 月份导航
const prevMonth = () => {
  calendarPlaceholder.value = calendarPlaceholder.value.subtract({ months: 1 })
}
const nextMonth = () => {
  calendarPlaceholder.value = calendarPlaceholder.value.add({ months: 1 })
}

// 日历日期选择
const handleDateSelect = (date: DateValue | undefined) => {
  if (!date) return
  if (activeInput.value === 'start') {
    startDate.value = date
  } else {
    endDate.value = date
  }
}

// 设置时间
const setHour = (h: string) => {
  if (activeInput.value === 'start') startTimeHour.value = h
  else endTimeHour.value = h
  scrollToValue(hourListRef, h)
}

const setMinute = (m: string) => {
  if (activeInput.value === 'start') startTimeMinute.value = m
  else endTimeMinute.value = m
  scrollToValue(minuteListRef, m)
}

const setSecond = (s: string) => {
  if (activeInput.value === 'start') startTimeSecond.value = s
  else endTimeSecond.value = s
  scrollToValue(secondListRef, s)
}

// 解析并初始化值
const initValues = () => {
  const parseDateTime = (isoStr: string | null) => {
    if (!isoStr) return { date: undefined as any, h: '00', m: '00', s: '00' }
    const normalized = isoStr.replace(' ', 'T')
    const [datePart, timePart] = normalized.split('T')
    const date = datePart ? parseDate(datePart) : undefined
    const parts = (timePart || '').split(':')
    return { date, h: parts[0] || '00', m: parts[1] || '00', s: parts[2] || '00' }
  }

  const sp = parseDateTime(localValue.value.start)
  startDate.value = sp.date
  startTimeHour.value = sp.h
  startTimeMinute.value = sp.m
  startTimeSecond.value = sp.s

  const ep = parseDateTime(localValue.value.end)
  endDate.value = ep.date
  endTimeHour.value = ep.date ? ep.h : '23'
  endTimeMinute.value = ep.date ? ep.m : '59'
  endTimeSecond.value = ep.date ? ep.s : '59'

  const activeDate = activeInput.value === 'start' ? sp.date : ep.date
  if (activeDate) calendarPlaceholder.value = activeDate
}

// 根据格式构建日期时间字符串（始终返回有效的 ISO 格式）
const buildDateTimeStr = (date: any, h: string, m: string, s: string): string | null => {
  if (!date) return null
  let result = date.toString()
  if (formatConfig.value.showHour) {
    result += `T${h}`
    if (formatConfig.value.showMinute) {
      result += `:${m}`
      if (formatConfig.value.showSecond) {
        result += `:${s}`
      }
    } else {
      // 不显示分钟时，仍需补充 :00 以构成有效 ISO 格式
      result += `:00`
    }
  }
  return result
}

// 确认
const handleConfirm = () => {
  const start = buildDateTimeStr(
    startDate.value,
    startTimeHour.value,
    startTimeMinute.value,
    startTimeSecond.value
  )
  if (props.mode === 'single') {
    localValue.value = { start, end: null }
    emit('change', { start, end: null })
  } else {
    const end = buildDateTimeStr(
      endDate.value,
      endTimeHour.value,
      endTimeMinute.value,
      endTimeSecond.value
    )
    localValue.value = { start, end }
    emit('change', { start, end })
  }
  // 关闭 picker
  isPickerVisible.value = false
}

// 清空
const handleClear = () => {
  if (props.mode === 'single') {
    startDate.value = undefined
    startTimeHour.value = '00'
    startTimeMinute.value = '00'
    startTimeSecond.value = '00'
    localValue.value = { start: null, end: null }
    emit('change', { start: null, end: null })
    isPickerVisible.value = false
    return
  }

  if (activeInput.value === 'start') {
    startDate.value = undefined
    startTimeHour.value = '00'
    startTimeMinute.value = '00'
    startTimeSecond.value = '00'
  } else {
    endDate.value = undefined
    endTimeHour.value = '23'
    endTimeMinute.value = '59'
    endTimeSecond.value = '59'
  }

  // 更新 localValue
  const start = buildDateTimeStr(
    startDate.value,
    startTimeHour.value,
    startTimeMinute.value,
    startTimeSecond.value
  )
  const end = buildDateTimeStr(
    endDate.value,
    endTimeHour.value,
    endTimeMinute.value,
    endTimeSecond.value
  )
  localValue.value = { start, end }
  emit('change', { start, end })

  // 关闭 picker
  isPickerVisible.value = false
}

watch(
  () => props.value,
  (newVal) => {
    localValue.value = {
      start: newVal?.start || null,
      end: newVal?.end || null,
    }
    initValues()
  },
  { deep: true }
)

watch(isPickerVisible, (visible) => {
  if (!visible || !props.appendToBody) return
  const inputEl = activeInput.value === 'start' ? startInputRef.value : endInputRef.value
  calculatePickerDirection(inputEl)
  nextTick(() => updatePickerPosition())
})

const handleWindowResize = () => {
  if (!isPickerVisible.value || !props.appendToBody) return
  const inputEl = activeInput.value === 'start' ? startInputRef.value : endInputRef.value
  calculatePickerDirection(inputEl)
  updatePickerPosition()
}

// 处理点击外部关闭 picker
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node

  // 检查是否点击在 picker 内部（picker 现在在 body 中）
  const isClickInPicker = pickerRef.value?.contains(target)

  // 检查是否点击在输入框内部
  const isClickInStartInput = startInputRef.value?.contains(target)
  const isClickInEndInput = endInputRef.value?.contains(target)

  if (!isClickInPicker && !isClickInStartInput && !isClickInEndInput) {
    isPickerVisible.value = false
  }
}

onMounted(() => {
  window.addEventListener('resize', handleWindowResize)
  nextTick(() => {
    const h = activeInput.value === 'start' ? startTimeHour.value : endTimeHour.value
    const m = activeInput.value === 'start' ? startTimeMinute.value : endTimeMinute.value
    const s = activeInput.value === 'start' ? startTimeSecond.value : endTimeSecond.value
    scrollToValue(hourListRef, h)
    scrollToValue(minuteListRef, m)
    scrollToValue(secondListRef, s)
  })

  // 添加点击外部关闭 picker 的事件监听（使用 capture 模式）
  document.addEventListener('click', handleClickOutside, true)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleWindowResize)
  // 移除事件监听
  document.removeEventListener('click', handleClickOutside, true)
})

initValues()

const focus = () => {
  startInputRef.value?.focus()
}

const open = () => {
  if (props.mode === 'single') {
    openSinglePicker()
  }
}

defineExpose({
  focus,
  open,
})
</script>

<template>
  <div class="aurora-date-range-picker">
    <!-- 开始时间 / 单时间模式 -->
    <div class="datetime-section">
      <div v-if="props.mode === 'range'" class="datetime-label">开始时间</div>
      <div
        ref="startInputRef"
        class="datetime-input"
        :class="{ active: activeInput === 'start' || props.mode === 'single' }"
        @click.stop="props.mode === 'single' ? openSinglePicker() : setActiveInput('start')"
      >
        <span :class="['datetime-text', !startDisplayStr && 'placeholder']">
          {{
            startDisplayStr ||
            (typeof props.placeholder === 'string' ? props.placeholder : props.placeholder[0])
          }}
        </span>
        <i class="iconfont icon-time clock-icon"></i>
      </div>

      <!-- 日期选择器（single 模式下也用这个） -->
      <Teleport to="body" :disabled="!props.appendToBody">
        <div
          v-if="isPickerVisible && (activeInput === 'start' || props.mode === 'single')"
          ref="pickerRef"
          class="calendar-time-container"
          :class="{ 'picker-up': !props.appendToBody && pickerDirection === 'up' }"
          :style="
            props.appendToBody
              ? {
                  position: 'fixed',
                  left: `${pickerPosition.left}px`,
                  top: `${pickerPosition.top}px`,
                  zIndex: 9999,
                }
              : undefined
          "
          @click.stop
        >
          <!-- 头部 -->
          <div class="calendar-time-header">
            <div class="calendar-time-header-left">
              <button type="button" class="calendar-nav-btn" @click.stop="prevYear">
                <i class="iconfont icon-arrow-double-left nav-icon"></i>
              </button>
              <button type="button" class="calendar-nav-btn" @click.stop="prevMonth">
                <i class="iconfont icon-arrow-left nav-icon"></i>
              </button>
              <span class="calendar-heading"
                >{{ calendarPlaceholder.year }}年{{ (calendarPlaceholder.month || 0) + 1 }}月</span
              >
              <button type="button" class="calendar-nav-btn" @click.stop="nextMonth">
                <i class="iconfont icon-arrow-right nav-icon"></i>
              </button>
              <button type="button" class="calendar-nav-btn" @click.stop="nextYear">
                <i class="iconfont icon-arrow-double-right nav-icon"></i>
              </button>
            </div>
            <div
              v-if="formatConfig.showHour"
              class="calendar-time-header-right"
              :style="{ width: timePickerWidth + 'px' }"
            ></div>
          </div>

          <!-- 日历和时间选择器主体 -->
          <div class="calendar-time-body">
            <!-- 日历 -->
            <div class="calendar-wrapper">
              <CalendarRoot
                :key="activeInput"
                :model-value="currentCalendarDate"
                v-model:placeholder="calendarPlaceholder"
                :is-date-disabled="isDateDisabled"
                @update:model-value="handleDateSelect"
                class="calendar-root"
                locale="zh-CN"
                v-slot="{ grid, weekDays }"
              >
                <CalendarGrid class="calendar-grid">
                  <CalendarGridHead>
                    <tr class="calendar-week-row">
                      <CalendarHeadCell
                        v-for="day in weekDays"
                        :key="day"
                        class="calendar-week-day"
                        >{{ day }}</CalendarHeadCell
                      >
                    </tr>
                  </CalendarGridHead>
                  <CalendarGridBody>
                    <tr
                      v-for="(weekDates, index) in grid[0]?.rows"
                      :key="index"
                      class="calendar-week"
                    >
                      <CalendarCell
                        v-for="weekDate in weekDates"
                        :key="weekDate.toString()"
                        :date="weekDate"
                        class="calendar-cell"
                      >
                        <CalendarCellTrigger
                          :day="weekDate"
                          :month="grid[0]!.value"
                          class="calendar-day"
                          @dblclick="handleConfirm"
                        />
                      </CalendarCell>
                    </tr>
                  </CalendarGridBody>
                </CalendarGrid>
              </CalendarRoot>
            </div>

            <!-- 时间选择列（时 分 秒） -->
            <div
              v-if="formatConfig.showHour"
              class="time-picker"
              :style="{ width: timePickerWidth + 'px' }"
            >
              <div v-if="formatConfig.showHour" class="time-column" ref="hourListRef">
                <div
                  v-for="h in hours"
                  :key="h"
                  :data-value="h"
                  :class="[
                    'time-item',
                    activeHour === h && 'active',
                    isHourDisabled(h) && 'disabled',
                  ]"
                  @click="!isHourDisabled(h) && setHour(h)"
                >
                  <span class="time-item-inner">{{ h }}</span>
                </div>
              </div>
              <div v-if="formatConfig.showMinute" class="time-column" ref="minuteListRef">
                <div
                  v-for="m in minutes"
                  :key="m"
                  :data-value="m"
                  :class="[
                    'time-item',
                    activeMinute === m && 'active',
                    isMinuteDisabled(m) && 'disabled',
                  ]"
                  @click="!isMinuteDisabled(m) && setMinute(m)"
                >
                  <span class="time-item-inner">{{ m }}</span>
                </div>
              </div>
              <div v-if="formatConfig.showSecond" class="time-column" ref="secondListRef">
                <div
                  v-for="s in seconds"
                  :key="s"
                  :data-value="s"
                  :class="['time-item', activeSecond === s && 'active']"
                  @click="setSecond(s)"
                >
                  <span class="time-item-inner">{{ s }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="footer-buttons">
            <AuroraButton type="default" size="small" @click="handleClear">清空</AuroraButton>
            <AuroraButton type="primary" size="small" @click="handleConfirm">确认</AuroraButton>
          </div>
        </div>
      </Teleport>
    </div>

    <!-- 结束时间（仅 range 模式） -->
    <div v-if="props.mode === 'range'" class="datetime-section">
      <div class="datetime-label">结束时间</div>
      <div
        ref="endInputRef"
        class="datetime-input"
        :class="{ active: activeInput === 'end' }"
        @click.stop="setActiveInput('end')"
      >
        <span :class="['datetime-text', !endDisplayStr && 'placeholder']">
          {{ endDisplayStr || props.placeholder[1] }}
        </span>
        <i class="iconfont icon-time clock-icon"></i>
      </div>

      <!-- 结束时间的日期选择器 -->
      <Teleport to="body" :disabled="!props.appendToBody">
        <div
          v-if="isPickerVisible && activeInput === 'end'"
          ref="pickerRef"
          class="calendar-time-container"
          :class="{ 'picker-up': !props.appendToBody && pickerDirection === 'up' }"
          :style="
            props.appendToBody
              ? {
                  position: 'fixed',
                  left: `${pickerPosition.left}px`,
                  top: `${pickerPosition.top}px`,
                  zIndex: 9999,
                }
              : undefined
          "
          @click.stop
        >
          <!-- 头部 -->
          <div class="calendar-time-header">
            <div class="calendar-time-header-left">
              <button type="button" class="calendar-nav-btn" @click.stop="prevYear">
                <i class="iconfont icon-arrow-double-left nav-icon"></i>
              </button>
              <button type="button" class="calendar-nav-btn" @click.stop="prevMonth">
                <i class="iconfont icon-arrow-left nav-icon"></i>
              </button>
              <span class="calendar-heading"
                >{{ calendarPlaceholder.year }}年{{ (calendarPlaceholder.month || 0) + 1 }}月</span
              >
              <button type="button" class="calendar-nav-btn" @click.stop="nextMonth">
                <i class="iconfont icon-arrow-right nav-icon"></i>
              </button>
              <button type="button" class="calendar-nav-btn" @click.stop="nextYear">
                <i class="iconfont icon-arrow-double-right nav-icon"></i>
              </button>
            </div>
            <div
              v-if="formatConfig.showHour"
              class="calendar-time-header-right"
              :style="{ width: timePickerWidth + 'px' }"
            ></div>
          </div>

          <!-- 日历和时间选择器主体 -->
          <div class="calendar-time-body">
            <!-- 日历 -->
            <div class="calendar-wrapper">
              <CalendarRoot
                :key="activeInput"
                :model-value="currentCalendarDate"
                v-model:placeholder="calendarPlaceholder"
                :is-date-disabled="isDateDisabled"
                @update:model-value="handleDateSelect"
                class="calendar-root"
                locale="zh-CN"
                v-slot="{ grid, weekDays }"
              >
                <CalendarGrid class="calendar-grid">
                  <CalendarGridHead>
                    <tr class="calendar-week-row">
                      <CalendarHeadCell
                        v-for="day in weekDays"
                        :key="day"
                        class="calendar-week-day"
                        >{{ day }}</CalendarHeadCell
                      >
                    </tr>
                  </CalendarGridHead>
                  <CalendarGridBody>
                    <tr
                      v-for="(weekDates, index) in grid[0]?.rows"
                      :key="index"
                      class="calendar-week"
                    >
                      <CalendarCell
                        v-for="weekDate in weekDates"
                        :key="weekDate.toString()"
                        :date="weekDate"
                        class="calendar-cell"
                      >
                        <CalendarCellTrigger
                          :day="weekDate"
                          :month="grid[0]!.value"
                          class="calendar-day"
                          @dblclick="handleConfirm"
                        />
                      </CalendarCell>
                    </tr>
                  </CalendarGridBody>
                </CalendarGrid>
              </CalendarRoot>
            </div>

            <!-- 时间选择列（时 分 秒） -->
            <div
              v-if="formatConfig.showHour"
              class="time-picker"
              :style="{ width: timePickerWidth + 'px' }"
            >
              <div v-if="formatConfig.showHour" class="time-column" ref="hourListRef">
                <div
                  v-for="h in hours"
                  :key="h"
                  :data-value="h"
                  :class="[
                    'time-item',
                    activeHour === h && 'active',
                    isHourDisabled(h) && 'disabled',
                  ]"
                  @click="!isHourDisabled(h) && setHour(h)"
                >
                  <span class="time-item-inner">{{ h }}</span>
                </div>
              </div>
              <div v-if="formatConfig.showMinute" class="time-column" ref="minuteListRef">
                <div
                  v-for="m in minutes"
                  :key="m"
                  :data-value="m"
                  :class="[
                    'time-item',
                    activeMinute === m && 'active',
                    isMinuteDisabled(m) && 'disabled',
                  ]"
                  @click="!isMinuteDisabled(m) && setMinute(m)"
                >
                  <span class="time-item-inner">{{ m }}</span>
                </div>
              </div>
              <div v-if="formatConfig.showSecond" class="time-column" ref="secondListRef">
                <div
                  v-for="s in seconds"
                  :key="s"
                  :data-value="s"
                  :class="['time-item', activeSecond === s && 'active']"
                  @click="setSecond(s)"
                >
                  <span class="time-item-inner">{{ s }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="footer-buttons">
            <AuroraButton type="default" size="small" @click="handleClear">清空</AuroraButton>
            <AuroraButton type="primary" size="small" @click="handleConfirm"> 确认 </AuroraButton>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>

<style scoped>
.aurora-date-range-picker {
  position: relative;
  width: max-content;
  padding: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.datetime-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
}

.datetime-label {
  font-size: 12px;
  color: #676768;
  font-weight: 500;
}

.datetime-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 250px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #cfd3dc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.datetime-input:hover {
  border-color: #1b5dfe;
}

.datetime-input.active {
  border-color: #1b5dfe;
}

.datetime-text {
  font-size: 13px;
  color: #1a1b1e;
  flex: 1;
}

.datetime-text.placeholder {
  color: #c1c4c8;
}

.clock-icon {
  width: 14px;
  height: 14px;
  color: #898b8f;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* 日历 + 时间选择器容器 */
.calendar-time-container {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9999;
}

/* 向上弹出 */
.calendar-time-container.picker-up {
  top: auto;
  bottom: calc(100% + 4px);
}

/* 头部 */
.calendar-time-header {
  display: flex;
  height: 38px;
  background: #f0f2f4;
  border-bottom: 1px solid #e5e7eb;
}

.calendar-time-header-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 0 8px;
}

.calendar-time-header-right {
  flex-shrink: 0;
}

/* 日历和时间选择器主体 */
.calendar-time-body {
  display: flex;
  flex: 1;
}

.calendar-wrapper {
  flex: none;
  width: 278px;
  padding: 16px;
  min-width: 0;
}

.calendar-root {
  width: 100%;
}

/* 日历头部 */
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
}

.calendar-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: #898b8f;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  border: 1px solid #e6e7ea;
  padding: 0;
  flex-shrink: 0;
}

.calendar-nav-btn:hover {
  background: #f3f8ff;
  border-color: #1b5dfe;
  color: #1b5dfe;
}

.nav-icon {
  width: 14px;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  font-size: 12px;
}

.calendar-heading {
  font-size: 14px;
  font-weight: 500;
  color: #1a1b1e;
  flex: 1;
  text-align: center;
}

/* 日历表格 */
.calendar-grid {
  width: 100%;
}

.calendar-week-row {
  display: flex;
  width: 100%;
  height: 38px;
}

.calendar-week-day {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #898b8f;
}

.calendar-week {
  display: flex;
  width: 100%;
  height: 38px;
}

.calendar-cell {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.calendar-day {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
  background: transparent;
  border: none;
  color: #1a1b1e;
}

.calendar-day:hover {
  background: #eef4ff;
}

.calendar-day[data-selected] {
  background: #1b5dfe;
  color: white;
}

.calendar-day[data-outside-month] {
  color: #c1c4c8;
}

.calendar-day[data-disabled] {
  color: #c1c4c8;
  cursor: not-allowed;
}

.calendar-day[data-today]:not([data-selected]) {
  color: #1b5dfe;
  font-weight: 600;
}

/* 时间选择器 */
.time-picker {
  display: flex;
  flex-shrink: 0;
  border-left: 1px solid #e5e7eb;
}

.time-column {
  flex: 1;
  overflow-y: auto;
  height: 260px;
  scrollbar-width: none;
  padding: 4px 0;
}

.time-column::-webkit-scrollbar {
  display: none;
}

.time-column + .time-column {
  border-left: 1px solid #f0f0f0;
}

.time-item {
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
}

.time-item-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 13px;
  color: #1a1b1e;
  transition: all 0.15s;
  border-radius: 50%;
}

.time-item:hover .time-item-inner {
  background: #e8eefe;
  color: #1b5dfe;
  width: 28px;
  height: 28px;
}

.time-item.active .time-item-inner {
  background: #e8eefe;
  color: #1b5dfe;
  width: 28px;
  height: 28px;
}

/* 底部按钮 */
.footer-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid #e5e7eb;
}

.footer-buttons :deep(.aurora-button) {
  height: 24px;
  padding: 0 12px;
  font-size: 13px;
}

.footer-buttons :deep(.aurora-button--gradient) {
  min-width: 56px;
}
</style>
