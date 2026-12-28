import './ExploreMenu.css'
import { menu_list } from '../../assets/assets'


const ExploreMenu = ({ category, setCategory }) => {
    return (
        <section className='explore-menu' id='explore-menu'>
            <h1>Explore our menu</h1>
            <p className='explore-menu-text'>
                Explore delicious Korean meals and order your favorites with ease.
            </p>
            <div className='explore-menu-list'>
                {menu_list.map((item) => {
                    return (
                        <button
                            type="button"
                            onClick={() => setCategory(prev =>
                                prev === item.menu_name ? 'All' : item.menu_name
                            )}
                            key={item.id}
                            className='explore-menu-list-item'
                            aria-pressed={category === item.menu_name}
                        >
                            <img className={category === item.menu_name ? "active" : ""} src={item.menu_image} alt={item.menu_name} />
                            <p>{item.menu_name}</p>
                        </button>
                    )
                })}
            </div>
            <hr />
        </section>
    )
}

export default ExploreMenu