import { useContext } from 'react'
import './FoodItem.css'
import { MinusIcon, PlusIcon, StarIcon } from 'lucide-react'
import { StoreContext } from '../../context/StoreContext'

const FoodItem = ({ id, name, image, priceCent, description }) => {

    const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);

    return (
        <article className='food-item'>
            <div className='food-item-img-container'>
                <img
                    className="food-item-img"
                    src={`${import.meta.env.VITE_SERVER_URL}/images/${image}`}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                />
                {!cartItems[id]
                    ? <button
                        type="button"
                        className="add-item"
                        onClick={() => addToCart(id)}
                        aria-label={`Add ${name} to cart`}
                    >
                        <PlusIcon />
                    </button>
                    : <div className='food-item-counter'>
                        <button
                            type="button"
                            className="add"
                            onClick={() => addToCart(id)}
                            aria-label={`Increase ${name} quantity`}
                        >
                            <PlusIcon />
                        </button>
                        <p>{cartItems[id]}</p>
                        <button
                            type="button"
                            className="minus"
                            onClick={() => removeFromCart(id)}
                            aria-label={`Decrease ${name} quantity`}
                        >
                            <MinusIcon />
                        </button>
                    </div>
                }
            </div>
            <div className='food-item-info'>
                <p className='food-item-name'>{name}</p>
                <div className='rating-stars'>
                    <StarIcon />
                    <StarIcon />
                    <StarIcon />
                    <StarIcon />
                    <StarIcon />
                </div>
                <p className='food-item-desc'>{description}</p>
                <p className='food-item-price'>${(priceCent / 100).toFixed(2)}</p>
            </div>
        </article>
    )
}

export default FoodItem