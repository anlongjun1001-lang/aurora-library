<script setup lang="ts">
interface Props {
  text: string
  unit: string
}

defineProps<Props>()
</script>

<template>
  <div
    :style="{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: '4px',
      width: '100%',
    }"
  >
    <div
      :style="{
        textAlign: 'right',
        wordBreak: 'break-all',
        overflowWrap: 'break-word',
        lineHeight: '1.3',
        display: '-webkit-box',
        '-webkit-line-clamp': '2',
        '-webkit-box-orient': 'vertical',
        overflow: 'hidden',
        maxHeight: '3em',
      }"
    >
      {{ text }}<span :style="{ whiteSpace: 'nowrap' }">{{ unit }}</span>
    </div>
  </div>
</template>
