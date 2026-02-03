import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Users,
  MapPin,
  Phone,
  Building2,
  Loader2,
  UserCheck,
  Clock,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import type { Customer } from "@/types/database";

interface SalesRep {
  id: string;
  full_name: string;
  email: string;
}

interface PriceList {
  id: string;
  name: string;
  description?: string;
}

export default function CustomerApprovalPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesReps, setSalesReps] = useState<SalesRep[]>([]);
  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignData, setAssignData] = useState({
    sales_rep_id: "",
    price_list_id: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch pending customers
      const { data: pendingCustomers } = await supabase
        .from("customers")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      setCustomers(pendingCustomers || []);

      // Fetch sales reps
      const { data: reps } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("role", "sales_rep");
      setSalesReps(reps || []);

      // Fetch price lists
      const { data: lists } = await supabase
        .from("price_lists")
        .select("id, name, description")
        .eq("is_active", true);
      setPriceLists(lists || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setAssignData({
      sales_rep_id: customer.assigned_to || "",
      price_list_id: customer.price_list_id || "",
    });
    setShowAssignModal(true);
  };

  const handleReject = async (customerId: string) => {
    if (!confirm("Are you sure you want to reject this customer?")) return;

    try {
      const { error } = await supabase
        .from("customers")
        .update({ status: "suspended" })
        .eq("id", customerId);

      if (error) throw error;

      toast.success("Customer rejected");
      setCustomers(customers.filter((c) => c.id !== customerId));
    } catch (err: any) {
      toast.error(err.message || "Failed to reject customer");
    }
  };

  const handleConfirmApproval = async () => {
    if (!selectedCustomer) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("customers")
        .update({
          status: "active",
          assigned_to: assignData.sales_rep_id || null,
          price_list_id: assignData.price_list_id || null,
        })
        .eq("id", selectedCustomer.id);

      if (error) throw error;

      toast.success("Customer approved successfully");
      setCustomers(customers.filter((c) => c.id !== selectedCustomer.id));
      setShowAssignModal(false);
      setSelectedCustomer(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to approve customer");
    } finally {
      setIsSubmitting(false);
    }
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
          onClick={() => navigate("/customers")}
          className="text-slate-400"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white">Customer Approvals</h1>
          <p className="text-slate-400">{customers.length} pending approvals</p>
        </div>
      </div>

      {/* Pending Customers List */}
      {customers.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-800">
          <CardContent className="py-12 text-center">
            <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-4" />
            <h3 className="text-lg font-medium text-white">All caught up!</h3>
            <p className="text-slate-400">No pending customer approvals</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {customers.map((customer) => (
            <Card
              key={customer.id}
              className="bg-slate-900/60 border-slate-800"
            >
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {customer.name}
                      </h3>
                      <p className="text-sm text-slate-400">{customer.code}</p>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-400">
                        {customer.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {customer.phone}
                          </span>
                        )}
                        {customer.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {customer.city}
                          </span>
                        )}
                        {customer.lat && customer.lng && (
                          <span className="flex items-center gap-1 text-green-400">
                            <MapPin className="w-3 h-3" />
                            GPS captured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                      onClick={() => handleReject(customer.id)}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleApprove(customer)}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Assign Modal */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white">
          <DialogHeader>
            <DialogTitle>Approve Customer</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div className="p-4 rounded-lg bg-slate-800/50">
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="font-medium text-white">
                    {selectedCustomer?.name}
                  </p>
                  <p className="text-sm text-slate-400">
                    {selectedCustomer?.code}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assign Sales Rep</Label>
              <Select
                value={assignData.sales_rep_id}
                onValueChange={(v) =>
                  setAssignData({ ...assignData, sales_rep_id: v })
                }
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="Select sales rep (optional)" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800">
                  {salesReps.map((rep) => (
                    <SelectItem key={rep.id} value={rep.id}>
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-slate-400" />
                        {rep.full_name || rep.email}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Assign Price List</Label>
              <Select
                value={assignData.price_list_id}
                onValueChange={(v) =>
                  setAssignData({ ...assignData, price_list_id: v })
                }
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="Select price list (optional)" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800">
                  {priceLists.map((list) => (
                    <SelectItem key={list.id} value={list.id}>
                      {list.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowAssignModal(false)}
                className="border-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmApproval}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                Approve Customer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
