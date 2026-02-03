import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { supabase } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Grid3X3,
  List,
  Plus,
  Package,
  Heart,
  Loader2,
} from "lucide-react";
import { AdminOnly } from "@/components/auth/RoleGuard";
import { ProductDetailModal } from "@/components/products/ProductDetailModal";
import { AdminProductForm } from "@/components/products/AdminProductForm";
import type { Product } from "@/types/database";

export default function ProductsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const { user, role } = useAuthStore();

  useEffect(() => {
    fetchProducts();
    if (user) fetchFavorites();
  }, [user]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("user_favorites")
      .select("product_id")
      .eq("user_id", user.id);
    setFavorites(data?.map((f) => f.product_id) || []);
  };

  const toggleFavorite = async (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;

    const isFav = favorites.includes(productId);
    if (isFav) {
      await supabase
        .from("user_favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", productId);
      setFavorites(favorites.filter((id) => id !== productId));
    } else {
      await supabase.from("user_favorites").insert({
        user_id: user.id,
        product_id: productId,
      });
      setFavorites([...favorites, productId]);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()),
  );

  const getStockBadge = (product: Product) => {
    if (product.stock_qty === 0)
      return (
        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
          Out of Stock
        </Badge>
      );
    if (product.stock_qty <= product.low_stock_threshold)
      return (
        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
          Low Stock
        </Badge>
      );
    return (
      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
        In Stock
      </Badge>
    );
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setShowDetailModal(true);
  };

  const handleEditProduct = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditProduct(product);
    setShowProductForm(true);
  };

  const handleAddProduct = () => {
    setEditProduct(null);
    setShowProductForm(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-slate-400 mt-1">
            {products.length} products in catalog
          </p>
        </div>
        <AdminOnly>
          <Button
            className="bg-gradient-to-r from-blue-600 to-indigo-600"
            onClick={handleAddProduct}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </AdminOnly>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-slate-800/60 border-slate-700 text-white"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === "grid" ? "default" : "outline"}
            size="icon"
            onClick={() => setView("grid")}
            className="border-slate-700"
          >
            <Grid3X3 className="w-4 h-4" />
          </Button>
          <Button
            variant={view === "list" ? "default" : "outline"}
            size="icon"
            onClick={() => setView("list")}
            className="border-slate-700"
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div
        className={
          view === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            : "space-y-3"
        }
      >
        {filteredProducts.map((product) => (
          <Card
            key={product.id}
            className="bg-slate-900/60 border-slate-800 hover:border-blue-500/30 transition-all cursor-pointer group"
            onClick={() => handleProductClick(product)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 relative">
                  <Package className="w-8 h-8 text-slate-500" />
                  <button
                    onClick={(e) => toggleFavorite(product.id, e)}
                    className={`absolute -top-2 -right-2 p-1 rounded-full bg-slate-800 border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity ${
                      favorites.includes(product.id)
                        ? "text-red-400"
                        : "text-slate-400"
                    }`}
                  >
                    <Heart
                      className={`w-3 h-3 ${favorites.includes(product.id) ? "fill-current" : ""}`}
                    />
                  </button>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">
                    {product.name}
                  </h3>
                  <p className="text-sm text-slate-400">{product.sku}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-lg font-bold text-blue-400">
                      ₹{product.base_price.toLocaleString()}
                    </span>
                    {getStockBadge(product)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400">
            No products found
          </h3>
          <p className="text-sm text-slate-500">Try adjusting your search</p>
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        open={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedProduct(null);
        }}
      />

      {/* Admin Product Form */}
      <AdminProductForm
        product={editProduct}
        open={showProductForm}
        onClose={() => {
          setShowProductForm(false);
          setEditProduct(null);
        }}
        onSave={() => {
          fetchProducts();
          fetchFavorites();
        }}
      />
    </div>
  );
}
