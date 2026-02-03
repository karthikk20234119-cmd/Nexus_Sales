import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Search,
  Plus,
  Minus,
  History,
  Package,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface LedgerEntry {
  id: string;
  product_id: string;
  qty_change: number;
  qty_before: number;
  qty_after: number;
  reason: string;
  notes?: string;
  order_id?: string;
  created_at: string;
  created_by?: string;
  products: {
    name: string;
    sku: string;
  };
  profiles?: {
    full_name: string;
  };
}

export default function InventoryLedgerPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchLedger();
  }, []);

  const fetchLedger = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("inventory_ledger")
        .select(
          `
          *,
          products (name, sku),
          profiles:created_by (full_name)
        `,
        )
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      setEntries(data || []);
    } catch (err) {
      console.error("Failed to fetch ledger:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredEntries = entries.filter(
    (e) =>
      e.products?.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.products?.sku?.toLowerCase().includes(search.toLowerCase()) ||
      e.reason?.toLowerCase().includes(search.toLowerCase()),
  );

  const getTypeIcon = (qty_change: number) => {
    if (qty_change > 0) {
      return <ArrowUpRight className="w-4 h-4 text-green-400" />;
    }
    return <ArrowDownRight className="w-4 h-4 text-red-400" />;
  };

  const getTypeBadge = (qty_change: number, order_id?: string) => {
    if (order_id) {
      return (
        <Badge className="bg-blue-500/20 text-blue-400">Order Deduct</Badge>
      );
    }
    if (qty_change > 0) {
      return <Badge className="bg-green-500/20 text-green-400">Stock In</Badge>;
    }
    return <Badge className="bg-red-500/20 text-red-400">Stock Out</Badge>;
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
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/inventory")}
          className="text-slate-400"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white">Inventory Ledger</h1>
          <p className="text-slate-400">Stock movement history</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <Input
          placeholder="Search by product or reason..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-slate-800/60 border-slate-700 text-white"
        />
      </div>

      {/* Ledger Entries */}
      {filteredEntries.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="py-12 text-center">
            <History className="w-12 h-12 mx-auto text-slate-600 mb-4" />
            <h3 className="text-lg font-medium text-slate-400">
              No ledger entries
            </h3>
            <p className="text-slate-500">Stock movements will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase">
                      Date/Time
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase">
                      Product
                    </th>
                    <th className="text-center p-4 text-xs font-semibold text-slate-400 uppercase">
                      Type
                    </th>
                    <th className="text-right p-4 text-xs font-semibold text-slate-400 uppercase">
                      Qty
                    </th>
                    <th className="text-right p-4 text-xs font-semibold text-slate-400 uppercase">
                      Before
                    </th>
                    <th className="text-right p-4 text-xs font-semibold text-slate-400 uppercase">
                      After
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase">
                      Reason
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-400 uppercase">
                      User
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30"
                    >
                      <td className="p-4 text-slate-400 text-sm">
                        {new Date(entry.created_at).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">
                            <Package className="w-4 h-4 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm">
                              {entry.products?.name || "Unknown"}
                            </p>
                            <p className="text-slate-500 text-xs">
                              {entry.products?.sku || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {getTypeBadge(entry.qty_change, entry.order_id)}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {getTypeIcon(entry.qty_change)}
                          <span
                            className={
                              entry.qty_change > 0
                                ? "text-green-400"
                                : "text-red-400"
                            }
                          >
                            {entry.qty_change > 0 ? "+" : ""}
                            {entry.qty_change}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-right text-slate-400">
                        {entry.qty_before}
                      </td>
                      <td className="p-4 text-right text-white font-medium">
                        {entry.qty_after}
                      </td>
                      <td className="p-4 text-slate-300 text-sm max-w-[200px] truncate">
                        {entry.reason}
                      </td>
                      <td className="p-4 text-slate-400 text-sm">
                        {entry.profiles?.full_name || "System"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
