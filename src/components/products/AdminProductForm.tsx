import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Product, Category, Brand } from "@/types/database";
import { toast } from "sonner";

interface AdminProductFormProps {
  product?: Product | null;
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}

interface FormData {
  name: string;
  sku: string;
  description: string;
  base_price: number;
  cost_price: number;
  stock_qty: number;
  low_stock_threshold: number;
  unit: string;
  vat_rate: number;
  category_id: string;
  brand_id: string;
  barcode: string;
  is_active: boolean;
}

export function AdminProductForm({
  product,
  open,
  onClose,
  onSave,
}: AdminProductFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      sku: "",
      description: "",
      base_price: 0,
      cost_price: 0,
      stock_qty: 0,
      low_stock_threshold: 10,
      unit: "piece",
      vat_rate: 18,
      category_id: "",
      brand_id: "",
      barcode: "",
      is_active: true,
    },
  });

  useEffect(() => {
    fetchCategories();
    fetchBrands();
  }, []);

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        sku: product.sku,
        description: product.description || "",
        base_price: product.base_price,
        cost_price: product.cost_price || 0,
        stock_qty: product.stock_qty,
        low_stock_threshold: product.low_stock_threshold,
        unit: product.unit,
        vat_rate: product.vat_rate,
        category_id: product.category_id || "",
        brand_id: product.brand_id || "",
        barcode: product.barcode || "",
        is_active: product.is_active,
      });
    } else {
      reset({
        name: "",
        sku: "",
        description: "",
        base_price: 0,
        cost_price: 0,
        stock_qty: 0,
        low_stock_threshold: 10,
        unit: "piece",
        vat_rate: 18,
        category_id: "",
        brand_id: "",
        barcode: "",
        is_active: true,
      });
    }
  }, [product, reset]);

  const fetchCategories = async () => {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true);
    setCategories(data || []);
  };

  const fetchBrands = async () => {
    const { data } = await supabase
      .from("brands")
      .select("*")
      .eq("is_active", true);
    setBrands(data || []);
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const productData = {
        name: data.name,
        sku: data.sku,
        description: data.description || null,
        base_price: data.base_price,
        cost_price: data.cost_price || null,
        stock_qty: data.stock_qty,
        low_stock_threshold: data.low_stock_threshold,
        unit: data.unit,
        vat_rate: data.vat_rate,
        category_id: data.category_id || null,
        brand_id: data.brand_id || null,
        barcode: data.barcode || null,
        is_active: data.is_active,
        updated_at: new Date().toISOString(),
      };

      if (product) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", product.id);
        if (error) throw error;
        toast.success("Product updated successfully");
      } else {
        const { error } = await supabase.from("products").insert(productData);
        if (error) throw error;
        toast.success("Product created successfully");
      }

      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to save product");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    if (!confirm("Are you sure you want to delete this product?")) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id);
      if (error) throw error;
      toast.success("Product deleted");
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {/* Name */}
            <div className="col-span-2 space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                {...register("name", { required: "Name is required" })}
                className="bg-slate-800 border-slate-700"
                placeholder="Enter product name"
              />
              {errors.name && (
                <p className="text-red-400 text-sm">{errors.name.message}</p>
              )}
            </div>

            {/* SKU */}
            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                {...register("sku", { required: "SKU is required" })}
                className="bg-slate-800 border-slate-700"
                placeholder="PROD-001"
              />
              {errors.sku && (
                <p className="text-red-400 text-sm">{errors.sku.message}</p>
              )}
            </div>

            {/* Barcode */}
            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode</Label>
              <Input
                id="barcode"
                {...register("barcode")}
                className="bg-slate-800 border-slate-700"
                placeholder="123456789"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={watch("category_id")}
                onValueChange={(v) => setValue("category_id", v)}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800">
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Brand */}
            <div className="space-y-2">
              <Label>Brand</Label>
              <Select
                value={watch("brand_id")}
                onValueChange={(v) => setValue("brand_id", v)}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800">
                  {brands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Base Price */}
            <div className="space-y-2">
              <Label htmlFor="base_price">Base Price (₹) *</Label>
              <Input
                id="base_price"
                type="number"
                step="0.01"
                {...register("base_price", {
                  required: true,
                  valueAsNumber: true,
                })}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Cost Price */}
            <div className="space-y-2">
              <Label htmlFor="cost_price">Cost Price (₹)</Label>
              <Input
                id="cost_price"
                type="number"
                step="0.01"
                {...register("cost_price", { valueAsNumber: true })}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* VAT Rate */}
            <div className="space-y-2">
              <Label htmlFor="vat_rate">VAT Rate (%)</Label>
              <Input
                id="vat_rate"
                type="number"
                {...register("vat_rate", { valueAsNumber: true })}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Unit */}
            <div className="space-y-2">
              <Label>Unit</Label>
              <Select
                value={watch("unit")}
                onValueChange={(v) => setValue("unit", v)}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800">
                  <SelectItem value="piece">Piece</SelectItem>
                  <SelectItem value="kg">Kilogram</SelectItem>
                  <SelectItem value="g">Gram</SelectItem>
                  <SelectItem value="l">Liter</SelectItem>
                  <SelectItem value="ml">Milliliter</SelectItem>
                  <SelectItem value="box">Box</SelectItem>
                  <SelectItem value="pack">Pack</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Stock Qty */}
            <div className="space-y-2">
              <Label htmlFor="stock_qty">Stock Quantity</Label>
              <Input
                id="stock_qty"
                type="number"
                {...register("stock_qty", { valueAsNumber: true })}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Low Stock Threshold */}
            <div className="space-y-2">
              <Label htmlFor="low_stock_threshold">Low Stock Alert</Label>
              <Input
                id="low_stock_threshold"
                type="number"
                {...register("low_stock_threshold", { valueAsNumber: true })}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Description */}
            <div className="col-span-2 space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                className="bg-slate-800 border-slate-700 min-h-[100px]"
                placeholder="Product description..."
              />
            </div>

            {/* Active Toggle */}
            <div className="col-span-2 flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div>
                <Label className="text-base">Active</Label>
                <p className="text-sm text-slate-400">
                  Product is visible in catalog
                </p>
              </div>
              <Switch
                checked={watch("is_active")}
                onCheckedChange={(v) => setValue("is_active", v)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            {product && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4 mr-2" />
                )}
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {product ? "Update" : "Create"} Product
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
