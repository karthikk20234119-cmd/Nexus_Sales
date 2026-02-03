import { Star, ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    addToCart(product);
    toast.success(`${product.name.slice(0, 30)}... added to cart`);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="product-card group">
      {/* Image Container */}
      <div 
        className="relative aspect-square overflow-hidden bg-secondary/30 cursor-pointer"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 px-2 py-1 text-xs font-semibold bg-primary text-primary-foreground rounded">
            {product.badge}
          </span>
        )}

        {/* Wishlist Button */}
        <button className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-card/80 backdrop-blur rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-card hover:text-destructive">
          <Heart className="w-4 h-4" />
        </button>

        {/* Quick Add */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="cart"
            size="sm"
            className="w-full"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </Button>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 space-y-2">
        <h3 
          className="font-medium text-sm line-clamp-2 min-h-[2.5rem] hover:text-primary transition-colors cursor-pointer"
          onClick={() => navigate(`/product/${product.id}`)}
        >
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-rating text-rating" />
            <span className="text-sm font-medium">{product.rating}</span>
          </div>
          <span className="text-xs text-muted-foreground">
            ({product.reviews.toLocaleString()} reviews)
          </span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-primary">${product.price}</span>
          {product.originalPrice && (
            <>
              <span className="text-sm text-muted-foreground line-through">
                ${product.originalPrice}
              </span>
              <span className="text-xs font-semibold text-success">
                {discount}% off
              </span>
            </>
          )}
        </div>

        {/* Stock Status */}
        {product.inStock ? (
          <p className="text-xs text-success font-medium">In Stock</p>
        ) : (
          <p className="text-xs text-destructive font-medium">Out of Stock</p>
        )}
      </div>
    </div>
  );
}
