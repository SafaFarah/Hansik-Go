import './OrderInfoCards.css'
import { User, MapPin, CreditCard } from 'lucide-react'
 
const OrderInfoCards = ({ order, formatPrice }) => {
    const { address } = order

    const deliveryFeeCent = order.deliveryFeeCent ?? 0
    const totalAmountCent = order.totalAmountCent ?? order.amountCent

    return (
        <>
            <div className="details-card">
                <div className="details-title">
                    <User size={20} />
                    <h3>Customer</h3>
                </div>

                <p>
                    <strong>
                        {address.firstName} {address.lastName}
                    </strong>
                </p>
                <p>{address.email}</p>
                <p>{address.phone}</p>
            </div>

            <div className="details-card">
                <div className="details-title">
                    <MapPin size={20} />
                    <h3>Delivery Address</h3>
                </div>

                <p>{address.street}</p>
                <p>{address.city}, {address.state}</p>
                <p>{address.zipCode}</p>
                <p>{address.country}</p>
            </div>

            <div className="details-card">
                <div className="details-title">
                    <CreditCard size={20} />
                    <h3>Payment</h3>
                </div>

                <p>
                    Status:{' '}
                    <strong className={`payment-status ${order.paymentStatus}`}>
                        {order.paymentStatus}
                    </strong>
                </p>

                <p>
                    Subtotal: <strong>{formatPrice(order.amountCent)}</strong>
                </p>

                <p>
                    Delivery Fee: <strong>{formatPrice(deliveryFeeCent)}</strong>
                </p>

                <p>
                    Total: <strong>{formatPrice(totalAmountCent)}</strong>
                </p>
            </div>
        </>
    )
}

export default OrderInfoCards