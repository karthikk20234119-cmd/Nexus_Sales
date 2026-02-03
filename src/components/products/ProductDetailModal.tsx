import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Heart,
  Package,
  Tag,
  Building2,
  Box,
  AlertCircle,
  Plus,
  Minus,
  ShoppingCart,
} from "lucide-react";
import type { Product, Category, Brand } from "@/types/database";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

interface ProductDetailModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAddToCart?: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  open,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const { user } = useAuthStore();
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState<Category | null>(null);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);

  useEffect(() => {
    if (product?.category_id) {
      supabase
        .from("categories")
        .select("*")
        .eq("id", product.category_id)
        .single()
        .then(({ data }) => setCategory(data));
    }
    if (product?.brand_id) {
      supabase
        .from("brands")
        .select("*")
        .eq("id", product.brand_id)
        .single()
        .then(({ data }) => setBrand(data));
    }
  }, [product]);

  useEffect(() => {
    if (user && product) {
      checkFavorite();
    }
  }, [user, product]);

  const checkFavorite = async () => {
    if (!user || !product) return;
    const { data } = await supabase
      .from("user_favorites")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", product.id)
      .single();
    setIsFavorite(!!data);
  };

  const toggleFavorite = async () => {
    if (!user || !product) return;
    setIsLoadingFavorite(true);

    try {
      if (isFavorite) {
        await supabase
          .from("user_favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", product.id);
        setIsFavorite(false);
      } else {
        await supabase.from("user_favorites").insert({
          user_id: user.id,
          product_id: product.id,
        });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Favorite toggle error:", err);
    } finally {
      setIsLoadingFavorite(false);
    }
  };

  const handleAddToCart = () => {
    if (product && onAddToCart) {
      onAddToCart(product, quantity);
      onClose();
    }
  };

  if (!product) return null;

  const stockStatus =
    product.stock_qty <= 0
      ? { label: "Out of Stock", color: "bg-red-500/20 text-red-400" }
      : product.stock_qty <= product.low_stock_threshold
        ? { label: "Low Stock", color: "bg-yellow-500/20 text-yellow-400" }
        : { label: "In Stock", color: "bg-green-500/20 text-green-400" };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-white p-0 gap-0">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Product Image */}
          <div className="relative bg-slate-800/50 p-8 flex items-center justify-center min-h-[300px]">
            <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center">
              <Package className="w-20 h-20 text-blue-400" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={`absolute top-4 right-4 ${isFavorite ? "text-red-400" : "text-slate-400"}`}
              onClick={toggleFavorite}
              disabled={isLoadingFavorite}
            >
              <Heart
                className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`}
              />
            </Button>
          </div>

          {/* Product Details */}
          <div className="p-6">
            <DialogHeader className="mb-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge
                    variant="outline"
                    className="mb-2 text-xs border-slate-700"
                  >
                    {product.sku}
                  </Badge>
                  <DialogTitle className="text-xl font-bold text-white">
                    {product.name}
                  </DialogTitle>
                </div>
                <Badge className={stockStatus.color}>{stockStatus.label}</Badge>
              </div>
            </DialogHeader>

            <div className="space-y-4">
              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  ₹{product.base_price.toLocaleString()}
                </span>
                <span className="text-sm text-slate-500">/{product.unit}</span>
                {product.vat_rate > 0 && (
                  <Badge
                    variant="outline"
                    className="text-xs border-slate-700 text-slate-400"
                  >
                    +{product.vat_rate}% VAT
                  </Badge>
                )}
              </div>

              <Separator className="bg-slate-800" />

              {/* Details */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                {category && (
                  <div className="flex items-center gap-2 text-slate-400">
                    <Tag className="w-4 h-4" />
                    <span>{category.name}</span>
                  </div>
                )}
                {brand && (
                  <div className="flex items-center gap-2 text-slate-400">
                    <Building2 className="w-4 h-4" />
                    <span>{brand.name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-400">
                  <Box className="w-4 h-4" />
                  <span>
                    {product.stock_qty} {product.unit}s in stock
                  </span>
                </div>
                {product.stock_qty <= product.low_stock_threshold &&
                  product.stock_qty > 0 && (
                    <div className="flex items-center gap-2 text-yellow-400">
                      <AlertCircle className="w-4 h-4" />
                      <span>Low stock alert</span>
                    </div>
                  )}
              </div>

              {product.description && (
                <>
                  <Separator className="bg-slate-800" />
                  <p className="text-sm text-slate-400">
                    {product.description}
                  </p>
                </>
              )}

              <Separator className="bg-slate-800" />

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-300">
                  Quantity:
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-slate-700"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-slate-700"
                    onClick={() =>
                      setQuantity(Math.min(product.stock_qty, quantity + 1))
                    }
                    disabled={quantity >= product.stock_qty}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Add to Order Button */}
              {onAddToCart && (
                <Button
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  onClick={handleAddToCart}
                  disabled={product.stock_qty <= 0}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Order - ₹
                  {(product.base_price * quantity).toLocaleString()}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
