import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { 
  Star, 
  Heart, 
  Share2, 
  ShoppingCart, 
  Truck, 
  Shield, 
  RotateCcw,
  ChevronLeft,
  Minus,
  Plus,
  Check
} from "lucide-react";
import { useState } from "react";

const mockReviews = [
  { id: 1, author: "John D.", rating: 5, date: "2 days ago", comment: "Excellent product! Exactly as described and fast shipping.", helpful: 24 },
  { id: 2, author: "Sarah M.", rating: 4, date: "1 week ago", comment: "Great quality for the price. Would recommend to others.", helpful: 18 },
  { id: 3, author: "Mike R.", rating: 5, date: "2 weeks ago", comment: "Best purchase I've made this year. Very satisfied!", helpful: 31 },
];

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <Button onClick={() => navigate("/")}>Go Back Home</Button>
        </div>
        <Footer />
      </div>
    );
  }

  // Mock multiple images using the same image with different params
  const images = [
    product.image,
    `${product.image}&v=2`,
    `${product.image}&v=3`,
    `${product.image}&v=4`,
  ];

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success(`${quantity} item(s) added to cart`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    toast.success("Proceeding to checkout...");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-6">
        {/* Breadcrumb */}
        <button 
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Products
        </button>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-xl bg-secondary/30 border">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === idx 
                      ? "border-primary ring-2 ring-primary/20" 
                      : "border-transparent hover:border-muted-foreground/30"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Badge */}
            {product.badge && (
              <span className="inline-block px-3 py-1 text-sm font-semibold bg-primary text-primary-foreground rounded-full">
                {product.badge}
              </span>
            )}

            {/* Title */}
            <h1 className="text-2xl lg:text-3xl font-bold leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(product.rating)
                        ? "fill-rating text-rating"
                        : "fill-muted text-muted"
                    }`}
                  />
                ))}
                <span className="ml-2 font-semibold">{product.rating}</span>
              </div>
              <span className="text-muted-foreground">
                {product.reviews.toLocaleString()} reviews
              </span>
            </div>

            {/* Price */}
            <div className="space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-primary">
                  ${product.price}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ${product.originalPrice}
                    </span>
                    <span className="px-2 py-1 text-sm font-semibold bg-success/10 text-success rounded">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Inclusive of all taxes
              </p>
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {product.inStock ? (
                <>
                  <Check className="w-5 h-5 text-success" />
                  <span className="text-success font-medium">In Stock</span>
                </>
              ) : (
                <span className="text-destructive font-medium">Out of Stock</span>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="font-medium">Quantity:</span>
              <div className="flex items-center gap-2 border rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-semibold">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="cart"
                size="xl"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </Button>
              <Button
                variant="buy"
                size="xl"
                className="flex-1"
                onClick={handleBuyNow}
                disabled={!product.inStock}
              >
                Buy Now
              </Button>
            </div>

            {/* Secondary Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setIsWishlisted(!isWishlisted);
                  toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
                }}
                className={`flex items-center gap-2 text-sm transition-colors ${
                  isWishlisted ? "text-destructive" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-current" : ""}`} />
                {isWishlisted ? "Wishlisted" : "Add to Wishlist"}
              </button>
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Share2 className="w-5 h-5" />
                Share
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div className="flex flex-col items-center gap-2 text-center">
                <Truck className="w-8 h-8 text-primary" />
                <span className="text-xs text-muted-foreground">Free Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <RotateCcw className="w-8 h-8 text-primary" />
                <span className="text-xs text-muted-foreground">30 Days Return</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <Shield className="w-8 h-8 text-primary" />
                <span className="text-xs text-muted-foreground">2 Year Warranty</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <section className="mt-12 pt-8 border-t">
          <h2 className="text-xl font-bold mb-4">Product Description</h2>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>
              Experience premium quality with this exceptional product. Designed with attention to detail
              and crafted using the finest materials, it delivers outstanding performance and durability.
            </p>
            <p className="mt-4">
              Whether you're looking for reliability, style, or functionality, this product exceeds
              expectations in every category. Perfect for everyday use and special occasions alike.
            </p>
          </div>
        </section>

        {/* Specifications */}
        <section className="mt-12 pt-8 border-t">
          <h2 className="text-xl font-bold mb-4">Specifications</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: "Category", value: product.category },
              { label: "SKU", value: `SKU-${product.id.padStart(6, "0")}` },
              { label: "Availability", value: product.inStock ? "In Stock" : "Out of Stock" },
              { label: "Rating", value: `${product.rating} / 5` },
            ].map((spec) => (
              <div key={spec.label} className="flex justify-between py-3 border-b">
                <span className="text-muted-foreground">{spec.label}</span>
                <span className="font-medium capitalize">{spec.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Reviews */}
        <section className="mt-12 pt-8 border-t">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Customer Reviews</h2>
            <Button variant="outline">Write a Review</Button>
          </div>
          
          <div className="space-y-6">
            {mockReviews.map((review) => (
              <div key={review.id} className="p-4 rounded-lg bg-secondary/30 border">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                      {review.author[0]}
                    </div>
                    <div>
                      <p className="font-medium">{review.author}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < review.rating
                                  ? "fill-rating text-rating"
                                  : "fill-muted text-muted"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">{review.date}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
                <p className="text-xs text-muted-foreground mt-3">
                  {review.helpful} people found this helpful
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
