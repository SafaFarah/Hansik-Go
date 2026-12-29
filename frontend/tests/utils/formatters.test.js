
import { formatPrice, formatDate } from '../../src/utils/formatters'

describe('Formatter utilities', () => {
  describe('formatPrice', () => {
    test('should format cents as US dollars', () => {
      expect(formatPrice(1500)).toBe('$15.00')
    })

    test('should format zero correctly', () => {
      expect(formatPrice(0)).toBe('$0.00')
    })
  })

  describe('formatDate', () => {
    test('should return N/A when date is missing', () => {
      expect(formatDate(null)).toBe('N/A')
    })

    test('should return N/A when date is invalid', () => {
      expect(formatDate('invalid-date')).toBe('N/A')
    })

    test('should format a valid date with date and time', () => {
      const result = formatDate('2026-06-15T14:30:00')

      expect(result).toContain('June')
      expect(result).toContain('15')
      expect(result).toContain('2026')
      expect(result).toContain('2:30 PM')
    })
  })
})
