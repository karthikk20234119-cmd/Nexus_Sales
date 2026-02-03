import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StockAdjustmentModal } from "@/components/inventory/StockAdjustmentModal";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import {
  Search,
  Package,
  AlertTriangle,
  TrendingDown,
  Plus,
  Minus,
  History,
  Loader2,
  Bell,
  RefreshCw,
} from "lucide-react";
import type { Product } from "@/types/database";

export default function InventoryPage() {
  const navigate = useNavigate();
  const { role } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAdjustModal, setShowAdjustModal] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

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

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = !showLowStock || p.stock_qty <= p.low_stock_threshold;
    return matchesSearch && matchesFilter;
  });

  const totalProducts = products.length;
  const lowStockCount = products.filter(
    (p) => p.stock_qty > 0 && p.stock_qty <= p.low_stock_threshold,
  ).length;
  const outOfStockCount = products.filter((p) => p.stock_qty === 0).length;
  const totalValue = products.reduce(
    (sum, p) => sum + p.stock_qty * p.base_price,
    0,
  );

  const getStockBadge = (qty: number, reorder: number) => {
    if (qty === 0)
      return (
        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
          Out of Stock
        </Badge>
      );
    if (qty <= reorder)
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

  const handleAdjust = (product: Product) => {
    setSelectedProduct(product);
    setShowAdjustModal(true);
  };

  const isAdmin = role === "admin" || role === "manager";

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
          <h1 className="text-2xl font-bold text-white">Inventory</h1>
          <p className="text-slate-400 mt-1">
            Manage stock levels and reorder points
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchProducts}
            className="border-slate-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {isAdmin && (
            <Button
              variant="outline"
              onClick={() => navigate("/inventory/ledger")}
              className="border-slate-700"
            >
              <History className="w-4 h-4 mr-2" />
              View Ledger
            </Button>
          )}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <Card className="bg-yellow-500/10 border-yellow-500/30">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <Bell className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="flex-1">
              <p className="text-yellow-400 font-medium">Low Stock Alert</p>
              <p className="text-yellow-400/80 text-sm">
                {lowStockCount} product{lowStockCount > 1 ? "s" : ""} below
                reorder level
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowLowStock(true)}
              className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
            >
              View
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Total Products</p>
                <p className="text-2xl font-bold text-white">{totalProducts}</p>
              </div>
              <Package className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Low Stock</p>
                <p className="text-2xl font-bold text-yellow-400">
                  {lowStockCount}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Out of Stock</p>
                <p className="text-2xl font-bold text-red-400">
                  {outOfStockCount}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Stock Value</p>
                <p className="text-2xl font-bold text-green-400">
                  ₹{totalValue.toLocaleString()}
                </p>
              </div>
              <Package className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-slate-800/60 border-slate-700 text-white"
          />
        </div>
        <Button
          variant={showLowStock ? "default" : "outline"}
          onClick={() => setShowLowStock(!showLowStock)}
          className={showLowStock ? "bg-yellow-600" : "border-slate-700"}
        >
          <AlertTriangle className="w-4 h-4 mr-2" />
          Low Stock Only
        </Button>
      </div>

      {/* Table */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase">
                    Product
                  </th>
                  <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase">
                    SKU
                  </th>
                  <th className="text-right p-4 text-xs font-semibold text-slate-400 uppercase">
                    Stock
                  </th>
                  <th className="text-right p-4 text-xs font-semibold text-slate-400 uppercase">
                    Reorder
                  </th>
                  <th className="text-center p-4 text-xs font-semibold text-slate-400 uppercase">
                    Status
                  </th>
                  <th className="text-right p-4 text-xs font-semibold text-slate-400 uppercase">
                    Value
                  </th>
                  {isAdmin && (
                    <th className="text-center p-4 text-xs font-semibold text-slate-400 uppercase">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30"
                  >
                    <td className="p-4 text-white font-medium">
                      {product.name}
                    </td>
                    <td className="p-4 text-slate-400">{product.sku}</td>
                    <td className="p-4 text-right text-white">
                      {product.stock_qty}
                    </td>
                    <td className="p-4 text-right text-slate-400">
                      {product.low_stock_threshold}
                    </td>
                    <td className="p-4 text-center">
                      {getStockBadge(
                        product.stock_qty,
                        product.low_stock_threshold,
                      )}
                    </td>
                    <td className="p-4 text-right text-white">
                      ₹
                      {(
                        product.stock_qty * product.base_price
                      ).toLocaleString()}
                    </td>
                    {isAdmin && (
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            className="w-8 h-8 border-slate-700 hover:bg-red-500/10 hover:border-red-500/50"
                            onClick={() => handleAdjust(product)}
                            title="Adjust Stock"
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            className="w-8 h-8 border-slate-700 hover:bg-green-500/10 hover:border-green-500/50"
                            onClick={() => handleAdjust(product)}
                            title="Adjust Stock"
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="p-8 text-center text-slate-400"
                    >
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Stock Adjustment Modal */}
      <StockAdjustmentModal
        product={selectedProduct}
        open={showAdjustModal}
        onClose={() => {
          setShowAdjustModal(false);
          setSelectedProduct(null);
        }}
        onComplete={fetchProducts}
      />
    </div>
  );
}
