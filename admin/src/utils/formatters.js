// Format monetary values stored in cents.
export const formatPrice = (priceCent) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format((priceCent || 0) / 100)
}

// Format dates consistently across admin pages.
export const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    })
}