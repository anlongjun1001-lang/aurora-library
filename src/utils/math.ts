import Decimal from 'decimal.js'

export type MathInput = number | string

function toDecimal(value: MathInput): Decimal | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  if (Number.isNaN(num)) throw new Error(`Invalid number: ${value}`)
  return new Decimal(value)
}

export function add(a: MathInput, b: MathInput): string {
  const da = toDecimal(a)
  const db = toDecimal(b)
  if (!da || !db) return ''
  return da.plus(db).toString()
}

export function subtract(a: MathInput, b: MathInput): string {
  const da = toDecimal(a)
  const db = toDecimal(b)
  if (!da || !db) return ''
  return da.minus(db).toString()
}

export function multiply(a: MathInput, b: MathInput): string {
  const da = toDecimal(a)
  const db = toDecimal(b)
  if (!da || !db) return ''
  return da.times(db).toString()
}

export function divide(a: MathInput, b: MathInput): string {
  const da = toDecimal(a)
  const db = toDecimal(b)
  if (!da || !db) return ''
  if (db.isZero()) throw new Error('Divide by zero')
  return da.dividedBy(db).toString()
}

export function toFixed(value: MathInput, digits: number): string {
  const d = toDecimal(value)
  if (!d) return ''
  return d.toFixed(digits)
}

export function toFixedTrim(value: MathInput, digits: number): string {
  const fixed = toFixed(value, digits)
  if (fixed === '') return ''
  return fixed.replace(/\.?0+$/, '')
}

export function chain(value: MathInput) {
  const d = toDecimal(value)
  return {
    add: (b: MathInput) => chain(d ? d.plus(b.toString()).toString() : '0'),
    subtract: (b: MathInput) => chain(d ? d.minus(b.toString()).toString() : '0'),
    multiply: (b: MathInput) => chain(d ? d.times(b.toString()).toString() : '0'),
    divide: (b: MathInput) => chain(d ? d.dividedBy(b.toString()).toString() : '0'),
    toString: () => (d ? d.toString() : ''),
  }
}
