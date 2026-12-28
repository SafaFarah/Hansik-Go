export const formatPrice = (priceCent = 0) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(priceCent / 100)
}

export const formatDate = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) return 'N/A'

    return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    })
}