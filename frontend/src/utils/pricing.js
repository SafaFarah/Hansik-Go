export const FREE_DELIVERY_LIMIT = 30
export const DELIVERY_FEE = 5

export const calculateDeliveryFee = (subtotal) => {
    return subtotal >= FREE_DELIVERY_LIMIT ? 0 : DELIVERY_FEE
}

export const calculateOrderTotal = (subtotal) => {
    return subtotal + calculateDeliveryFee(subtotal)
}