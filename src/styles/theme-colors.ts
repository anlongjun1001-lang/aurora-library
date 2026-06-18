export interface ColorItem {
  name: string
  desc: string
  value: string
}

export interface ColorTheme {
  key: string
  label: string
  colors: ColorItem[]
  gradients: ColorItem[]
}

export const colorThemes: ColorTheme[] = [
  {
    key: 'default',
    label: '默认蓝',
    colors: [
      { name: '主色', desc: 'Primary', value: '#1B5DFE' },
      { name: '主色浅色', desc: 'Primary Light', value: '#EBF4FF' },
      { name: '主色悬停', desc: 'Primary Hover', value: '#1548C8' },
      { name: '成功', desc: 'Success', value: '#10B981' },
      { name: '成功浅色', desc: 'Success Light', value: '#ECFDF5' },
      { name: '警告', desc: 'Warning', value: '#F59E0B' },
      { name: '警告浅色', desc: 'Warning Light', value: '#FEF3C7' },
      { name: '危险', desc: 'Danger', value: '#EF4444' },
      { name: '危险浅色', desc: 'Danger Light', value: '#FEF2F2' },
      { name: '信息', desc: 'Info', value: '#3D9CFE' },
      { name: '信息浅色', desc: 'Info Light', value: '#EFF6FF' },
      { name: '页面背景', desc: 'Background', value: '#F8F9FA' },
      { name: '卡片背景', desc: 'Card', value: '#FFFFFF' },
      { name: '边框', desc: 'Border', value: '#E5E7EB' },
      { name: '主要文字', desc: 'Text Primary', value: '#1A1B1E' },
      { name: '次要文字', desc: 'Text Secondary', value: '#676768' },
      { name: '禁用', desc: 'Disabled', value: '#D1D5DB' },
      { name: '禁用文字', desc: 'Disabled Text', value: '#9EA2B0' },
      { name: '买入背景深色', desc: 'Buy Background Dark', value: '#FFDFE1' },
      { name: '卖出背景深色', desc: 'Sell Background Dark', value: '#D3F3E3' },
      { name: '买入文字深色', desc: 'Buy Text Dark', value: '#C71B00' },
      { name: '卖出文字深色', desc: 'Sell Text Dark', value: '#016E48' },
      { name: '买入背景浅色', desc: 'Buy Background Light', value: '#FFF8F6' },
      { name: '卖出背景浅色', desc: 'Sell Background Light', value: '#F5FCF9' },
      { name: '蓝色文字', desc: 'Blue Text', value: '#1B5DFE' },
      { name: '蓝色背景', desc: 'Blue Background', value: '#EBF2FF' },
      { name: '绿色文字', desc: 'Green Text', value: '#007286' },
      { name: '绿色背景', desc: 'Green Background', value: '#E5F4F6' },
      { name: '紫色文字', desc: 'Purple Text', value: '#BD13C2' },
      { name: '紫色背景', desc: 'Purple Background', value: '#FDE4FF' },
      { name: '橙色文字', desc: 'Orange Text', value: '#FF6900' },
      { name: '橙色背景', desc: 'Orange Background', value: '#FEF0E1' },
      { name: '蓝紫色文字', desc: 'BluePurple Text', value: '#5B1EFF' },
      { name: '蓝紫色背景', desc: 'BluePurple Background', value: '#E9E7FF' },
      { name: '主色亮', desc: 'Primary Bright', value: '#5988F9' },
      { name: '必填色', desc: 'Required', value: '#FF3737' },
      { name: '中性边框', desc: 'Neutral Border', value: '#C5C8CF' },
      { name: '朴素按钮边框', desc: 'Plain Button Border', value: '#AFB0B3' },
      { name: '禁用主色', desc: 'Disabled Primary', value: '#93C5FD' },
      { name: '滚动条', desc: 'Scrollbar', value: '#C3C6CD' },
      { name: '滚动条悬停', desc: 'Scrollbar Hover', value: '#A0A2A8' },
      { name: '占位符文字', desc: 'Placeholder', value: '#C1C4C8' },
      { name: '开关禁用背景', desc: 'Switch Disabled', value: '#D9D9D9' },
      { name: '轨道背景', desc: 'Track Background', value: '#E6E7EA' },
      { name: '浅灰背景', desc: 'Gray Light Background', value: '#F3F4F6' },
      { name: '选中背景', desc: 'Selected Background', value: '#F3F8FF' },
    ],
    gradients: [
      {
        name: '主按钮背景色',
        desc: 'Primary Button Background',
        value: 'linear-gradient(135deg, #41A1FF 0%, #0F51F1 100%)',
      },
      {
        name: '主色渐变',
        desc: 'Primary Gradient',
        value: 'linear-gradient(135deg, #3D9CFE 0%, #1B5DFE 100%)',
      },
      {
        name: '成功渐变',
        desc: 'Success Gradient',
        value: 'linear-gradient(135deg, #34D399 0%, #10B981 100%)',
      },
      {
        name: '警告渐变',
        desc: 'Warning Gradient',
        value: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)',
      },
      {
        name: '危险渐变',
        desc: 'Danger Gradient',
        value: 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',
      },
      {
        name: '卡片渐变',
        desc: 'Card Gradient',
        value: 'linear-gradient(180deg, #FCFDFF 0%, #FAFBFF 100%)',
      },
    ],
  },
  {
    key: 'purple',
    label: '极光紫',
    colors: [
      { name: '主色', desc: 'Primary', value: '#8B5CF6' },
      { name: '主色浅色', desc: 'Primary Light', value: '#FAF5FF' },
      { name: '主色悬停', desc: 'Primary Hover', value: '#7C3AED' },
      { name: '成功', desc: 'Success', value: '#14B8A6' },
      { name: '成功浅色', desc: 'Success Light', value: '#F0FDFA' },
      { name: '警告', desc: 'Warning', value: '#F59E0B' },
      { name: '警告浅色', desc: 'Warning Light', value: '#FEF3C7' },
      { name: '危险', desc: 'Danger', value: '#F43F5E' },
      { name: '危险浅色', desc: 'Danger Light', value: '#FFF1F2' },
      { name: '信息', desc: 'Info', value: '#A855F7' },
      { name: '信息浅色', desc: 'Info Light', value: '#FAF5FF' },
      { name: '页面背景', desc: 'Background', value: '#FAF5FF' },
      { name: '卡片背景', desc: 'Card', value: '#FFFFFF' },
      { name: '边框', desc: 'Border', value: '#E9D5FF' },
      { name: '主要文字', desc: 'Text Primary', value: '#1A1B1E' },
      { name: '次要文字', desc: 'Text Secondary', value: '#7C7C7D' },
      { name: '禁用', desc: 'Disabled', value: '#DDD6FE' },
      { name: '禁用文字', desc: 'Disabled Text', value: '#9EA2B0' },
      { name: '买入背景深色', desc: 'Buy Background Dark', value: '#FFDFE1' },
      { name: '卖出背景深色', desc: 'Sell Background Dark', value: '#D3F3E3' },
      { name: '买入文字深色', desc: 'Buy Text Dark', value: '#C71B00' },
      { name: '卖出文字深色', desc: 'Sell Text Dark', value: '#016E48' },
      { name: '买入背景浅色', desc: 'Buy Background Light', value: '#FFF8F6' },
      { name: '卖出背景浅色', desc: 'Sell Background Light', value: '#F5FCF9' },
      { name: '蓝色文字', desc: 'Blue Text', value: '#1B5DFE' },
      { name: '蓝色背景', desc: 'Blue Background', value: '#EBF2FF' },
      { name: '绿色文字', desc: 'Green Text', value: '#007286' },
      { name: '绿色背景', desc: 'Green Background', value: '#E5F4F6' },
      { name: '紫色文字', desc: 'Purple Text', value: '#BD13C2' },
      { name: '紫色背景', desc: 'Purple Background', value: '#FDE4FF' },
      { name: '橙色文字', desc: 'Orange Text', value: '#FF6900' },
      { name: '橙色背景', desc: 'Orange Background', value: '#FEF0E1' },
      { name: '蓝紫色文字', desc: 'BluePurple Text', value: '#5B1EFF' },
      { name: '蓝紫色背景', desc: 'BluePurple Background', value: '#E9E7FF' },
      { name: '主色亮', desc: 'Primary Bright', value: '#5988F9' },
      { name: '必填色', desc: 'Required', value: '#FF3737' },
      { name: '中性边框', desc: 'Neutral Border', value: '#C5C8CF' },
      { name: '朴素按钮边框', desc: 'Plain Button Border', value: '#AFB0B3' },
      { name: '禁用主色', desc: 'Disabled Primary', value: '#93C5FD' },
      { name: '滚动条', desc: 'Scrollbar', value: '#C3C6CD' },
      { name: '滚动条悬停', desc: 'Scrollbar Hover', value: '#A0A2A8' },
      { name: '占位符文字', desc: 'Placeholder', value: '#C1C4C8' },
      { name: '开关禁用背景', desc: 'Switch Disabled', value: '#D9D9D9' },
      { name: '轨道背景', desc: 'Track Background', value: '#E6E7EA' },
      { name: '浅灰背景', desc: 'Gray Light Background', value: '#F3F4F6' },
      { name: '选中背景', desc: 'Selected Background', value: '#F3F8FF' },
    ],
    gradients: [
      {
        name: '主按钮背景色',
        desc: 'Primary Button Background',
        value: 'linear-gradient(135deg, #41A1FF 0%, #0F51F1 100%)',
      },
      {
        name: '主色渐变',
        desc: 'Primary Gradient',
        value: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)',
      },
      {
        name: '成功渐变',
        desc: 'Success Gradient',
        value: 'linear-gradient(135deg, #2DD4BF 0%, #14B8A6 100%)',
      },
      {
        name: '警告渐变',
        desc: 'Warning Gradient',
        value: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)',
      },
      {
        name: '危险渐变',
        desc: 'Danger Gradient',
        value: 'linear-gradient(135deg, #FB7185 0%, #F43F5E 100%)',
      },
      {
        name: '卡片渐变',
        desc: 'Card Gradient',
        value: 'linear-gradient(180deg, #FAF5FF 0%, #F3E8FF 100%)',
      },
    ],
  },
  {
    key: 'green',
    label: '森林绿',
    colors: [
      { name: '主色', desc: 'Primary', value: '#059669' },
      { name: '主色浅色', desc: 'Primary Light', value: '#F0FDF4' },
      { name: '主色悬停', desc: 'Primary Hover', value: '#047857' },
      { name: '成功', desc: 'Success', value: '#10B981' },
      { name: '成功浅色', desc: 'Success Light', value: '#F0FDF4' },
      { name: '警告', desc: 'Warning', value: '#D97706' },
      { name: '警告浅色', desc: 'Warning Light', value: '#FFFBEB' },
      { name: '危险', desc: 'Danger', value: '#DC2626' },
      { name: '危险浅色', desc: 'Danger Light', value: '#FEF2F2' },
      { name: '信息', desc: 'Info', value: '#0891B2' },
      { name: '信息浅色', desc: 'Info Light', value: '#ECFEFF' },
      { name: '页面背景', desc: 'Background', value: '#F0FDF4' },
      { name: '卡片背景', desc: 'Card', value: '#FFFFFF' },
      { name: '边框', desc: 'Border', value: '#BBF7D0' },
      { name: '主要文字', desc: 'Text Primary', value: '#1A1B1E' },
      { name: '次要文字', desc: 'Text Secondary', value: '#575859' },
      { name: '禁用', desc: 'Disabled', value: '#A7F3D0' },
      { name: '禁用文字', desc: 'Disabled Text', value: '#9EA2B0' },
      { name: '买入背景深色', desc: 'Buy Background Dark', value: '#FFDFE1' },
      { name: '卖出背景深色', desc: 'Sell Background Dark', value: '#D3F3E3' },
      { name: '买入文字深色', desc: 'Buy Text Dark', value: '#C71B00' },
      { name: '卖出文字深色', desc: 'Sell Text Dark', value: '#016E48' },
      { name: '买入背景浅色', desc: 'Buy Background Light', value: '#FFF8F6' },
      { name: '卖出背景浅色', desc: 'Sell Background Light', value: '#F5FCF9' },
      { name: '蓝色文字', desc: 'Blue Text', value: '#1B5DFE' },
      { name: '蓝色背景', desc: 'Blue Background', value: '#EBF2FF' },
      { name: '绿色文字', desc: 'Green Text', value: '#007286' },
      { name: '绿色背景', desc: 'Green Background', value: '#E5F4F6' },
      { name: '紫色文字', desc: 'Purple Text', value: '#BD13C2' },
      { name: '紫色背景', desc: 'Purple Background', value: '#FDE4FF' },
      { name: '橙色文字', desc: 'Orange Text', value: '#FF6900' },
      { name: '橙色背景', desc: 'Orange Background', value: '#FEF0E1' },
      { name: '蓝紫色文字', desc: 'BluePurple Text', value: '#5B1EFF' },
      { name: '蓝紫色背景', desc: 'BluePurple Background', value: '#E9E7FF' },
      { name: '主色亮', desc: 'Primary Bright', value: '#5988F9' },
      { name: '必填色', desc: 'Required', value: '#FF3737' },
      { name: '中性边框', desc: 'Neutral Border', value: '#C5C8CF' },
      { name: '朴素按钮边框', desc: 'Plain Button Border', value: '#AFB0B3' },
      { name: '禁用主色', desc: 'Disabled Primary', value: '#93C5FD' },
      { name: '滚动条', desc: 'Scrollbar', value: '#C3C6CD' },
      { name: '滚动条悬停', desc: 'Scrollbar Hover', value: '#A0A2A8' },
      { name: '占位符文字', desc: 'Placeholder', value: '#C1C4C8' },
      { name: '开关禁用背景', desc: 'Switch Disabled', value: '#D9D9D9' },
      { name: '轨道背景', desc: 'Track Background', value: '#E6E7EA' },
      { name: '浅灰背景', desc: 'Gray Light Background', value: '#F3F4F6' },
      { name: '选中背景', desc: 'Selected Background', value: '#F3F8FF' },
    ],
    gradients: [
      {
        name: '主按钮背景色',
        desc: 'Primary Button Background',
        value: 'linear-gradient(135deg, #41A1FF 0%, #0F51F1 100%)',
      },
      {
        name: '主色渐变',
        desc: 'Primary Gradient',
        value: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
      },
      {
        name: '主色渐变',
        desc: 'Primary Gradient',
        value: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      },
      {
        name: '成功渐变',
        desc: 'Success Gradient',
        value: 'linear-gradient(135deg, #34D399 0%, #10B981 100%)',
      },
      {
        name: '警告渐变',
        desc: 'Warning Gradient',
        value: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      },
      {
        name: '危险渐变',
        desc: 'Danger Gradient',
        value: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      },
      {
        name: '卡片渐变',
        desc: 'Card Gradient',
        value: 'linear-gradient(180deg, #F0FDF4 0%, #DCFCE7 100%)',
      },
    ],
  },
  {
    key: 'orange',
    label: '暖橙',
    colors: [
      { name: '主色', desc: 'Primary', value: '#EA580C' },
      { name: '主色浅色', desc: 'Primary Light', value: '#FFF7ED' },
      { name: '主色悬停', desc: 'Primary Hover', value: '#C2410C' },
      { name: '成功', desc: 'Success', value: '#65A30D' },
      { name: '成功浅色', desc: 'Success Light', value: '#F7FEE7' },
      { name: '警告', desc: 'Warning', value: '#EAB308' },
      { name: '警告浅色', desc: 'Warning Light', value: '#FEFCE8' },
      { name: '危险', desc: 'Danger', value: '#E11D48' },
      { name: '危险浅色', desc: 'Danger Light', value: '#FFF1F2' },
      { name: '信息', desc: 'Info', value: '#0284C7' },
      { name: '信息浅色', desc: 'Info Light', value: '#F0F9FF' },
      { name: '页面背景', desc: 'Background', value: '#FFF7ED' },
      { name: '卡片背景', desc: 'Card', value: '#FFFFFF' },
      { name: '边框', desc: 'Border', value: '#FED7AA' },
      { name: '主要文字', desc: 'Text Primary', value: '#1A1B1E' },
      { name: '次要文字', desc: 'Text Secondary', value: '#78716C' },
      { name: '禁用', desc: 'Disabled', value: '#FDBA74' },
      { name: '禁用文字', desc: 'Disabled Text', value: '#9EA2B0' },
      { name: '买入背景深色', desc: 'Buy Background Dark', value: '#FFDFE1' },
      { name: '卖出背景深色', desc: 'Sell Background Dark', value: '#D3F3E3' },
      { name: '买入文字深色', desc: 'Buy Text Dark', value: '#C71B00' },
      { name: '卖出文字深色', desc: 'Sell Text Dark', value: '#016E48' },
      { name: '买入背景浅色', desc: 'Buy Background Light', value: '#FFF8F6' },
      { name: '卖出背景浅色', desc: 'Sell Background Light', value: '#F5FCF9' },
      { name: '蓝色文字', desc: 'Blue Text', value: '#1B5DFE' },
      { name: '蓝色背景', desc: 'Blue Background', value: '#EBF2FF' },
      { name: '绿色文字', desc: 'Green Text', value: '#007286' },
      { name: '绿色背景', desc: 'Green Background', value: '#E5F4F6' },
      { name: '紫色文字', desc: 'Purple Text', value: '#BD13C2' },
      { name: '紫色背景', desc: 'Purple Background', value: '#FDE4FF' },
      { name: '橙色文字', desc: 'Orange Text', value: '#FF6900' },
      { name: '橙色背景', desc: 'Orange Background', value: '#FEF0E1' },
      { name: '蓝紫色文字', desc: 'BluePurple Text', value: '#5B1EFF' },
      { name: '蓝紫色背景', desc: 'BluePurple Background', value: '#E9E7FF' },
      { name: '主色亮', desc: 'Primary Bright', value: '#5988F9' },
      { name: '必填色', desc: 'Required', value: '#FF3737' },
      { name: '中性边框', desc: 'Neutral Border', value: '#C5C8CF' },
      { name: '朴素按钮边框', desc: 'Plain Button Border', value: '#AFB0B3' },
      { name: '禁用主色', desc: 'Disabled Primary', value: '#93C5FD' },
      { name: '滚动条', desc: 'Scrollbar', value: '#C3C6CD' },
      { name: '滚动条悬停', desc: 'Scrollbar Hover', value: '#A0A2A8' },
      { name: '占位符文字', desc: 'Placeholder', value: '#C1C4C8' },
      { name: '开关禁用背景', desc: 'Switch Disabled', value: '#D9D9D9' },
      { name: '轨道背景', desc: 'Track Background', value: '#E6E7EA' },
      { name: '浅灰背景', desc: 'Gray Light Background', value: '#F3F4F6' },
      { name: '选中背景', desc: 'Selected Background', value: '#F3F8FF' },
    ],
    gradients: [
      {
        name: '主按钮背景色',
        desc: 'Primary Button Background',
        value: 'linear-gradient(135deg, #41A1FF 0%, #0F51F1 100%)',
      },
      {
        name: '主色渐变',
        desc: 'Primary Gradient',
        value: 'linear-gradient(135deg, #FB923C 0%, #EA580C 100%)',
      },
      {
        name: '成功渐变',
        desc: 'Success Gradient',
        value: 'linear-gradient(135deg, #84CC16 0%, #65A30D 100%)',
      },
      {
        name: '警告渐变',
        desc: 'Warning Gradient',
        value: 'linear-gradient(135deg, #FDE047 0%, #EAB308 100%)',
      },
      {
        name: '危险渐变',
        desc: 'Danger Gradient',
        value: 'linear-gradient(135deg, #FB7185 0%, #E11D48 100%)',
      },
      {
        name: '卡片渐变',
        desc: 'Card Gradient',
        value: 'linear-gradient(180deg, #FFF7ED 0%, #FFEDD5 100%)',
      },
    ],
  },
]

// 用于组件的便捷获取函数
export function getThemeColor(themeKey: string, colorName: string): string | undefined {
  const theme = colorThemes.find((t) => t.key === themeKey)
  if (!theme) return undefined
  const color = theme.colors.find((c) => c.name === colorName || c.desc === colorName)
  return color?.value
}

// 获取主题颜色的映射（用于组件）
export function getThemeColorMap(
  themeKey: string
): Record<string, { main: string; light: string; hover: string }> {
  const theme = colorThemes.find((t) => t.key === themeKey)
  if (!theme) return {}

  const map: Record<string, { main: string; light: string; hover: string }> = {}

  const colorMap: Record<string, string> = {}
  theme.colors.forEach((c) => {
    colorMap[c.desc] = c.value
  })

  const types = ['Primary', 'Success', 'Warning', 'Danger', 'Info']
  types.forEach((type) => {
    const main = colorMap[type]
    const light = colorMap[`${type} Light`]
    const hover = colorMap[`${type} Hover`]
    if (main) {
      map[type.toLowerCase()] = {
        main,
        light: light || main,
        hover: hover || main,
      }
    }
  })

  return map
}

// 获取主题渐变色（用于组件）
export function getThemeGradient(themeKey: string, gradientName: string): string | undefined {
  const theme = colorThemes.find((t) => t.key === themeKey)
  if (!theme) return undefined
  const gradient = theme.gradients.find((g) => g.name === gradientName || g.desc === gradientName)
  return gradient?.value
}
