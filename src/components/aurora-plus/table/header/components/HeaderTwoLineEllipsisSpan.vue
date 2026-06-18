<script setup lang="ts">
interface Props {
  text: string
}

defineProps<Props>()
</script>

<template>
  <span
    :style="{
      display: '-webkit-box',
      '-webkit-line-clamp': '2',
      '-webkit-box-orient': 'vertical',
      overflow: 'hidden',
      lineHeight: '1.5',
      maxHeight: '3em',
    }"
  >
    {{ text }}
  </span>
</template>
