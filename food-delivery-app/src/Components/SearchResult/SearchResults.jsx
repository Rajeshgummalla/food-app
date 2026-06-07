import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import RestaurantSearchCard from "../RestaurantSearchCard/RestaurantSearchCard";

function SearchResults({ onAddToCart }) {
  const location = useLocation();
  const searchTerm = new URLSearchParams(location.search).get("q")?.toLowerCase() || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAndFilter = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
        const res = await fetch(`${API_URL}/food`);
        if (!res.ok) throw new Error("Failed to fetch food items");
        const data = await res.json();
        
        const filtered = data.filter(item =>
          item.name.toLowerCase().includes(searchTerm)
        );
        setResults(filtered);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAndFilter();
  }, [searchTerm]);

  if (loading) {
    return <div className="container mt-5 text-center">Loading search results...</div>;
  }

  return (
    <div className="container mt-5">
      <h3>Search results for: "{searchTerm}"</h3>
      <div className="row">
        {results.length ? (
          results.map(item => (
            <div key={item.id} className="col-6 col-md-4 my-3">
              <RestaurantSearchCard
                name={item.name}
                image={item.image}
                cuisine={item.cuisine}
                price={item.price}
                rating={item.rating}
                onAddToCart={onAddToCart} // ✅ Corrected
              />
            </div>
          ))
        ) : (
          <p>No items found.</p>
        )}
      </div>
    </div>
  );
}

export default SearchResults;
