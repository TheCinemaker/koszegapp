import React from 'react';
import { Utensils, Coffee, Beer } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import EditorialCard from './EditorialCard';
import { FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

function getFallbackIcon(type) {
  const t = (type || '').toLowerCase();
  if (t.includes('kávé') || t.includes('cukrász') || t.includes('fagyi')) return Coffee;
  if (t.includes('bár') || t.includes('pub') || t.includes('bor') || t.includes('pince')) return Beer;
  return Utensils;
}

export default function GastroCard({ restaurant, priority = false }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const isFeatured = FEATURED_BY_CATEGORY.restaurants.includes(String(restaurant.id));
  const fav = isFavorite(restaurant.id);

  const imageSrc = restaurant.image
    ? restaurant.image.startsWith('/')
      ? restaurant.image
      : `/images/gastro/${restaurant.image}`
    : '';

  return (
    <EditorialCard
      to={`/gastronomy/${restaurant.id}`}
      image={imageSrc}
      imageFit={restaurant.imageFit || 'cover'}
      title={restaurant.name}
      subtitle={restaurant.description || restaurant.details}
      meta={restaurant.address || 'Kőszeg'}
      badge={restaurant.type}
      featured={isFeatured}
      isFavorite={fav}
      onToggleFavorite={() => (fav ? removeFavorite(restaurant.id) : addFavorite(restaurant.id))}
      FallbackIcon={getFallbackIcon(restaurant.type)}
      priority={priority}
    />
  );
}
