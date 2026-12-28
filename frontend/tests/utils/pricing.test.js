
import {
  calculateDeliveryFee,
  calculateOrderTotal,
  FREE_DELIVERY_LIMIT,
  DELIVERY_FEE
} from '../../src/utils/pricing'

describe('Pricing utilities', () => {
  describe('calculateDeliveryFee', () => {
    test('should return the delivery fee when subtotal is below the free delivery limit', () => {
      expect(calculateDeliveryFee(20)).toBe(DELIVERY_FEE)
    })

    test('should return zero when subtotal reaches the free delivery limit', () => {
      expect(calculateDeliveryFee(FREE_DELIVERY_LIMIT)).toBe(0)
    })

    test('should return zero when subtotal exceeds the free delivery limit', () => {
      expect(calculateDeliveryFee(40)).toBe(0)
    })
  })

  describe('calculateOrderTotal', () => {
    test('should include the delivery fee when subtotal is below the limit', () => {
      expect(calculateOrderTotal(20)).toBe(25)
    })

    test('should not include the delivery fee when subtotal reaches the free delivery limit', () => {
      expect(calculateOrderTotal(30)).toBe(30)
    })
  })
})