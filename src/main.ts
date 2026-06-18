import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from '@/App.vue'
import '@/assets/main.css'
import '@/assets/fonts/iconfont.css'

// 扩展 @tanstack/vue-table 的 ColumnMeta 类型
declare module '@tanstack/vue-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    title?: string
    unit?: string
    align?: 'left' | 'center' | 'right'
    alignRight?: boolean
    sortable?: boolean
    filterable?: boolean
    filterType?: 'checkbox' | 'textinput' | 'inputRange' | 'asyncCheckbox' | 'dateRange' | undefined
    filterColumn?: string
    precision?: number
    filterOptions?: { id: string; label: string }[]
    editable?: boolean
    editType?: 'text' | 'select' | 'searchSelect' | 'date'
    editOptions?: { value: string | number; label: string; disabled?: boolean }[]
    placeholder?: string
    dateFormat?: string
    group?: string
    groupHeaderClassName?: string
  }
}

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

app.mount('#app')
