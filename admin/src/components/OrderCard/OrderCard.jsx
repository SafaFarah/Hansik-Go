import { useNavigate } from 'react-router-dom'
import { formatDate, formatPrice } from '../../utils/formatters'
import './OrderCard.css'

const OrderCard = ({ order }) => {
    const navigate = useNavigate()

    const handleClick = () => {
        navigate(`/admin/orders/${order._id}`)
    }

    return (
        <article
            className="order-card"
            onClick={handleClick}
        >
            <div className="order-header">
                <div>
                    <strong>Order #{order._id.slice(-8)}</strong>
                    <p>{formatDate(order.createdAt)}</p>
                </div>

                <span className={`order-status ${order.orderStatus}`}>
                    {order.orderStatus.replaceAll('_', ' ')}
                </span>
            </div>

            <div className="order-customer">
                <strong>{order.customer.name}</strong>
                <p>{order.customer.phone}</p>
                <p>{order.customer.email}</p>
            </div>

            <div className="order-items">
                {order.items.map((item, index) => (
                    <p key={`${item.foodId || item.name}-${index}`}>
                        {item.name} x {item.quantity}
                    </p>
                ))}
            </div>

            <div className="order-payment">
                <span>
                    Payment:{' '}
                    <strong className={`payment-status ${order.paymentStatus}`}>
                        {order.paymentStatus}
                    </strong>
                </span>

                <strong>
                    {formatPrice(order.totalAmountCent ?? order.amountCent)}
                </strong>
            </div>
        </article>
    )
}

export default OrderCard