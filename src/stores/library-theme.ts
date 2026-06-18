import { ref } from 'vue'
import { defineStore } from 'pinia'

export type ThemeKey = 'default' | 'purple' | 'green' | 'orange'

export const useLibraryThemeStore = defineStore('libraryTheme', () => {
  const theme = ref<ThemeKey>('default')

  function setTheme(key: ThemeKey) {
    theme.value = key
  }

  return { theme, setTheme }
})
