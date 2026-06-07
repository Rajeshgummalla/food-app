import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import RestaurantCard from '../RestaurantCard/RestaurantCard';
import { useNavigate } from 'react-router-dom';
import api from '../../api'; // Assuming api.js is available two levels up, or we can use fetch

function RestaurantList({ onAddToCart }) {
  const navigate = useNavigate();
  const { category } = useParams();
  const [cart, setCart] = useState([]);
  const [restaurantData, setRestaurantData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFoodItems = async () => {
      try {
        // We can just use standard fetch since this is a public route
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
        const res = await fetch(`${API_URL}/food`);
        if (!res.ok) throw new Error("Failed to fetch food items");
        const data = await res.json();
        setRestaurantData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFoodItems();
  }, []);

  const handleAddToCart = (item) => {
    if (!item.quantity || item.quantity <= 0) return;

    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.name === item.name);
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.name === item.name
            ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
            : cartItem
        );
      } else {
        return [...prevCart, item];
      }
    });

    console.log("Item added to cart:", item);
    if (onAddToCart) onAddToCart(item);
  };

  const filteredRestaurants = restaurantData.filter(
    (item) => item.category === category
  );

  if (loading) {
    return <div className="container mt-4 text-center">Loading menu items...</div>;
  }

  return (
    <div className="container mt-4">
      <div className="row">
        {filteredRestaurants.map((restaurant) => (
          <div className="col-6 col-md-4 mb-4" key={restaurant.id}>
            <RestaurantCard
              {...restaurant}
              onAddToCart={(itemWithQuantity) => handleAddToCart(itemWithQuantity)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default RestaurantList;
