import './OrderItems.css'
import { Package } from 'lucide-react'

const OrderItems = ({ order, formatPrice }) => {

    return (
        <div className="details-card order-items-card">
            <div className="details-title">
                <Package size={20} />
                <h3>Order Items</h3>
            </div>

            <div className="details-items">
                {order.items.map((item, index) => (
                    <div
                        className="details-item"
                        key={item._id || `${item.foodId}-${index}`}
                    >
                        <div>
                            <strong>{item.name}</strong>
                            <p>Quantity: {item.quantity}</p>
                        </div>

                        <strong>
                            {formatPrice(item.priceCent * item.quantity)}
                        </strong>
                    </div>
                ))}
            </div>

            <div className="details-total">
                <div>
                    <span>Subtotal: </span>
                    <strong>{formatPrice(order.amountCent)}</strong>
                </div>
            </div>
        </div>
    )
}

export default OrderItems