import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { offlineOrderQueue } from "@/lib/order-queue";
import { SignatureStep } from "@/components/orders/SignatureStep";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Plus,
  Minus,
  Check,
  Users,
  Package,
  FileText,
  PenTool,
  CheckCircle,
  Loader2,
  WifiOff,
} from "lucide-react";
import type { Product, Customer } from "@/types/database";

interface CartItem {
  product: Product;
  quantity: number;
  discount_pct: number;
}

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  // Data state
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Order state
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    fetchData();

    // Online/offline listener
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchData = async () => {
    setIsLoadingData(true);
    try {
      const [customersRes, productsRes] = await Promise.all([
        supabase
          .from("customers")
          .select("*")
          .eq("status", "active")
          .order("name"),
        supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("name"),
      ]);
      setCustomers(customersRes.data || []);
      setProducts(productsRes.data || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setIsLoadingData(false);
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.code.toLowerCase().includes(customerSearch.toLowerCase()),
  );

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase()),
  );

  const addToCart = (product: Product) => {
    const existing = cart.find((c) => c.product.id === product.id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      );
    } else {
      setCart([...cart, { product, quantity: 1, discount_pct: 0 }]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(
      cart
        .map((c) => {
          if (c.product.id === productId) {
            const newQty = c.quantity + delta;
            return newQty > 0 ? { ...c, quantity: newQty } : c;
          }
          return c;
        })
        .filter((c) => c.quantity > 0),
    );
  };

  const subtotal = cart.reduce(
    (sum, item) =>
      sum +
      item.product.base_price * item.quantity * (1 - item.discount_pct / 100),
    0,
  );
  const vatRate = 18;
  const vat = subtotal * (vatRate / 100);
  const total = subtotal + vat;

  const handleSignatureComplete = async (
    signatureData: string,
    gpsLocation: { lat: number; lng: number } | null,
  ) => {
    if (!selectedCustomer || cart.length === 0) return;

    setIsSubmitting(true);

    try {
      const orderData = {
        customer_id: selectedCustomer.id,
        customer_name: selectedCustomer.name,
        items: cart.map((item) => ({
          product_id: item.product.id,
          product_name: item.product.name,
          product_sku: item.product.sku,
          quantity: item.quantity,
          unit_price: item.product.base_price,
          discount_pct: item.discount_pct,
          vat_rate: item.product.vat_rate,
          line_total:
            item.product.base_price *
            item.quantity *
            (1 - item.discount_pct / 100),
        })),
        subtotal,
        discount_pct: 0,
        discount_amount: 0,
        vat_amount: vat,
        grand_total: total,
        vat_method: "exclusive" as const,
        signature_url: signatureData,
        lat: gpsLocation?.lat,
        lng: gpsLocation?.lng,
      };

      // Add to offline queue (will sync immediately if online)
      await offlineOrderQueue.addOrder(orderData);

      if (isOnline) {
        toast.success("Order submitted successfully!");
      } else {
        toast.success("Order saved offline - will sync when online");
      }

      setOrderComplete(true);
      setStep(5); // Move to completion step
    } catch (err: any) {
      console.error("Order submission error:", err);
      toast.error(err.message || "Failed to submit order");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetOrder = () => {
    setStep(1);
    setSelectedCustomer(null);
    setCart([]);
    setOrderComplete(false);
  };

  const steps = [
    { num: 1, label: "Customer", icon: Users },
    { num: 2, label: "Products", icon: Package },
    { num: 3, label: "Review", icon: FileText },
    { num: 4, label: "Signature", icon: PenTool },
  ];

  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/orders")}
            className="text-slate-400"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">Create Order</h1>
            <p className="text-slate-400">Step {Math.min(step, 4)} of 4</p>
          </div>
        </div>
        {!isOnline && (
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
            <WifiOff className="w-3 h-3 mr-1" />
            Offline Mode
          </Badge>
        )}
      </div>

      {/* Progress */}
      {step <= 4 && (
        <div className="flex items-center justify-between px-4">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step >= s.num
                    ? "bg-blue-600 text-white"
                    : "bg-slate-800 text-slate-500"
                }`}
              >
                <s.icon className="w-5 h-5" />
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-12 sm:w-24 h-1 mx-2 ${
                    step > s.num ? "bg-blue-600" : "bg-slate-800"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Customer */}
      {step === 1 && (
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Select Customer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Search customers..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {filteredCustomers.map((customer) => (
                <div
                  key={customer.id}
                  onClick={() => setSelectedCustomer(customer)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedCustomer?.id === customer.id
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-slate-700 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white">
                        {customer.name}
                      </h3>
                      <p className="text-sm text-slate-400">{customer.code}</p>
                    </div>
                    {selectedCustomer?.id === customer.id && (
                      <Check className="w-5 h-5 text-blue-400" />
                    )}
                  </div>
                </div>
              ))}
              {filteredCustomers.length === 0 && (
                <p className="text-center text-slate-400 py-8">
                  No customers found
                </p>
              )}
            </div>
            <Button
              onClick={() => setStep(2)}
              disabled={!selectedCustomer}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Continue <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Products */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Search products..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="bg-slate-900/60 border-slate-800"
                >
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-white">{product.name}</h3>
                    <p className="text-sm text-slate-400">{product.sku}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-lg font-bold text-blue-400">
                        ₹{product.base_price.toLocaleString()}
                      </span>
                      <Button
                        size="sm"
                        onClick={() => addToCart(product)}
                        disabled={product.stock_qty <= 0}
                        className="bg-blue-600"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <Card className="bg-slate-900/60 border-slate-800 h-fit">
            <CardHeader>
              <CardTitle className="text-white">Cart ({cart.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <p className="text-slate-400 text-center py-8">
                  No items in cart
                </p>
              ) : (
                <>
                  {cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <p className="text-white text-sm">
                          {item.product.name}
                        </p>
                        <p className="text-slate-400 text-xs">
                          ₹{item.product.base_price.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="w-7 h-7 border-slate-700"
                          onClick={() => updateQuantity(item.product.id, -1)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="text-white w-6 text-center">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="w-7 h-7 border-slate-700"
                          onClick={() => updateQuantity(item.product.id, 1)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-slate-700 pt-4 space-y-2">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal</span>
                      <span>₹{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>VAT ({vatRate}%)</span>
                      <span>₹{vat.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-white font-bold">
                      <span>Total</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                  </div>
                </>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 border-slate-700"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={cart.length === 0}
                  className="flex-1 bg-blue-600"
                >
                  Review
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Order Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg bg-slate-800/50">
              <h3 className="text-sm text-slate-400 mb-1">Customer</h3>
              <p className="text-white font-semibold">
                {selectedCustomer?.name}
              </p>
              <p className="text-slate-400 text-sm">{selectedCustomer?.code}</p>
            </div>
            <div>
              <h3 className="text-sm text-slate-400 mb-3">
                Items ({cart.length})
              </h3>
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex justify-between py-2 border-b border-slate-800"
                >
                  <span className="text-white">
                    {item.product.name} x {item.quantity}
                  </span>
                  <span className="text-slate-400">
                    ₹
                    {(item.product.base_price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
              <div className="flex justify-between text-white font-bold text-lg">
                <span>Total Amount</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setStep(2)}
                className="flex-1 border-slate-700"
              >
                Back
              </Button>
              <Button onClick={() => setStep(4)} className="flex-1 bg-blue-600">
                Continue to Signature
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Signature */}
      {step === 4 && (
        <SignatureStep
          onComplete={handleSignatureComplete}
          onBack={() => setStep(3)}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Step 5: Complete */}
      {step === 5 && (
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="py-12 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Order Submitted!
            </h2>
            <p className="text-slate-400 mb-6">
              {isOnline
                ? "Your order has been submitted for approval."
                : "Your order has been saved offline and will sync when you're back online."}
            </p>
            <div className="flex gap-4 justify-center">
              <Button
                variant="outline"
                onClick={() => navigate("/orders")}
                className="border-slate-700"
              >
                View Orders
              </Button>
              <Button onClick={resetOrder} className="bg-blue-600">
                New Order
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
