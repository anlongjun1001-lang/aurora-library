export interface HighlightTokenRule {
  type: string
  regex: RegExp
}

export interface HighlightToken {
  start: number
  end: number
  type: string
  text: string
}

const defaultTokenRules: HighlightTokenRule[] = [
  { type: 'comment', regex: /&lt;!--[\s\S]*?--&gt;/ },
  { type: 'comment', regex: /\/\/.*|\/\*[\s\S]*?\*\// },
  { type: 'interpolation', regex: /\{\{[\s\S]*?\}\}/ },
  { type: 'string', regex: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/ },
  { type: 'sfc', regex: /&lt;\/?(?:script|template|style)[^&]*?&gt;/ },
  { type: 'component', regex: /(?<=&lt;\/?)[A-Z][a-zA-Z0-9]*/ },
  {
    type: 'attr',
    regex:
      /(?<=\s)(?::[a-zA-Z][a-zA-Z0-9\-]*|@[a-zA-Z][a-zA-Z0-9\-]*|(?:modelValue|value|label|disabled|size|type|placeholder|clearable|maxLength|showWordLimit|error|errorMessage|rows|lang|setup|class|key|variant|direction|options|indeterminate|filterable|dropdownMaxHeight|width|plain|circle|text|loading|nativeType|prefix-icon|suffix-icon|icon-type|title|showMask|maskClosable|showCloseButton|height|headerClass|draggable|customClass|thumbSize|activeText|inactiveText|disabledBgColor|className|prefixIcon|iconType|showTooltip|triggerIcon|dropdownWidth|dropdownMinWidth|maxContentWidth|showCheckmark|highlightSelected|triggerChar|mode|defaultField|maxSelected))(?==|&gt;|\s)/,
  },
  {
    type: 'keyword',
    regex:
      /\b(?:import|from|const|let|var|ref|computed|true|false|as|type|export|default|function|return|watch|interface|extends)\b/,
  },
  { type: 'number', regex: /\b\d+\b/ },
]

export function highlightVueCode(code: string | undefined, classPrefix = 'hl-'): string {
  if (!code) return ''

  const text = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const tokens: HighlightToken[] = []

  for (const rule of defaultTokenRules) {
    const regex = new RegExp(rule.regex.source, 'g')
    let match: RegExpExecArray | null
    while ((match = regex.exec(text)) !== null) {
      tokens.push({
        start: match.index,
        end: match.index + match[0].length,
        type: rule.type,
        text: match[0],
      })
    }
  }

  tokens.sort((a, b) => a.start - b.start || b.end - a.end)

  const filtered: HighlightToken[] = []
  let lastEnd = -1
  for (const token of tokens) {
    if (token.start >= lastEnd) {
      filtered.push(token)
      lastEnd = token.end
    }
  }

  let result = ''
  let position = 0
  for (const token of filtered) {
    result += text.substring(position, token.start)
    result += `<span class="${classPrefix}${token.type}">${token.text}</span>`
    position = token.end
  }
  result += text.substring(position)

  return result
}
