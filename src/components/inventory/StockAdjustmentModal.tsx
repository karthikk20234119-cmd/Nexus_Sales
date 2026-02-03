import { useState } from "react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, Plus, Minus, Package } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import type { Product } from "@/types/database";

interface StockAdjustmentModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}

interface FormData {
  type: "add" | "remove";
  quantity: number;
  reason: string;
  notes: string;
}

const ADJUSTMENT_REASONS = {
  add: [
    "Purchase/Restock",
    "Return from Customer",
    "Inventory Count Adjustment",
    "Transfer In",
    "Other",
  ],
  remove: [
    "Damaged/Expired",
    "Lost/Theft",
    "Inventory Count Adjustment",
    "Transfer Out",
    "Sample/Giveaway",
    "Other",
  ],
};

export function StockAdjustmentModal({
  product,
  open,
  onClose,
  onComplete,
}: StockAdjustmentModalProps) {
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState<"add" | "remove">("add");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      type: "add",
      quantity: 1,
      reason: "",
      notes: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    if (!product || !user) return;

    setIsLoading(true);
    try {
      const quantityChange =
        adjustmentType === "add" ? data.quantity : -data.quantity;
      const newStock = product.stock_qty + quantityChange;

      if (newStock < 0) {
        toast.error("Cannot reduce stock below zero");
        setIsLoading(false);
        return;
      }

      // Update product stock
      const { error: updateError } = await supabase
        .from("products")
        .update({
          stock_qty: newStock,
          updated_at: new Date().toISOString(),
        })
        .eq("id", product.id);

      if (updateError) throw updateError;

      // Create inventory ledger entry
      const { error: ledgerError } = await supabase
        .from("inventory_ledger")
        .insert({
          product_id: product.id,
          qty_change: adjustmentType === "add" ? data.quantity : -data.quantity,
          qty_before: product.stock_qty,
          qty_after: newStock,
          reason: `${adjustmentType === "add" ? "Stock In" : "Stock Out"}: ${data.reason}`,
          notes: data.notes || null,
          created_by: user.id,
        });

      if (ledgerError) {
        console.error("Ledger entry error:", ledgerError);
        // Don't throw - stock was updated successfully
      }

      toast.success(
        `Stock ${adjustmentType === "add" ? "added" : "removed"} successfully`,
      );
      reset();
      onComplete();
      onClose();
    } catch (err: any) {
      console.error("Stock adjustment error:", err);
      toast.error(err.message || "Failed to adjust stock");
    } finally {
      setIsLoading(false);
    }
  };

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Stock</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Product Info */}
          <div className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/50">
            <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="font-medium text-white">{product.name}</p>
              <p className="text-sm text-slate-400">{product.sku}</p>
              <p className="text-sm text-slate-400">
                Current Stock:{" "}
                <span className="text-white font-medium">
                  {product.stock_qty}
                </span>
              </p>
            </div>
          </div>

          {/* Adjustment Type */}
          <div className="space-y-3">
            <Label>Adjustment Type</Label>
            <RadioGroup
              value={adjustmentType}
              onValueChange={(v) => setAdjustmentType(v as "add" | "remove")}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem value="add" id="add" className="peer sr-only" />
                <Label
                  htmlFor="add"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-slate-700 bg-slate-800/50 p-4 cursor-pointer hover:bg-slate-800 peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:bg-green-500/10"
                >
                  <Plus className="w-6 h-6 text-green-400 mb-2" />
                  <span className="text-white">Add Stock</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="remove"
                  id="remove"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="remove"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-slate-700 bg-slate-800/50 p-4 cursor-pointer hover:bg-slate-800 peer-data-[state=checked]:border-red-500 peer-data-[state=checked]:bg-red-500/10"
                >
                  <Minus className="w-6 h-6 text-red-400 mb-2" />
                  <span className="text-white">Remove Stock</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={adjustmentType === "remove" ? product.stock_qty : undefined}
              {...register("quantity", {
                required: "Quantity is required",
                min: { value: 1, message: "Quantity must be at least 1" },
                valueAsNumber: true,
              })}
              className="bg-slate-800 border-slate-700"
            />
            {errors.quantity && (
              <p className="text-red-400 text-sm">{errors.quantity.message}</p>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason *</Label>
            <select
              {...register("reason", { required: "Reason is required" })}
              className="w-full h-10 px-3 rounded-md bg-slate-800 border border-slate-700 text-white"
            >
              <option value="">Select a reason</option>
              {ADJUSTMENT_REASONS[adjustmentType].map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
            {errors.reason && (
              <p className="text-red-400 text-sm">{errors.reason.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              {...register("notes")}
              className="bg-slate-800 border-slate-700 min-h-[80px]"
              placeholder="Additional notes..."
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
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
              className={
                adjustmentType === "add"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : adjustmentType === "add" ? (
                <Plus className="w-4 h-4 mr-2" />
              ) : (
                <Minus className="w-4 h-4 mr-2" />
              )}
              {adjustmentType === "add" ? "Add Stock" : "Remove Stock"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
