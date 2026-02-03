import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  MapPin,
  Loader2,
  Save,
  Building2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";

interface CustomerFormData {
  name: string;
  code: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstin: string;
  notes: string;
}

export default function AddCustomerPage() {
  const navigate = useNavigate();
  const { user, role } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormData>({
    defaultValues: {
      name: "",
      code: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      gstin: "",
      notes: "",
    },
  });

  useEffect(() => {
    // Auto-get GPS on mount
    getGPSLocation();
  }, []);

  const getGPSLocation = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsGettingLocation(false);
      },
      (error) => {
        const errorMessages: Record<number, string> = {
          1: "Location permission denied",
          2: "Location unavailable",
          3: "Location request timed out",
        };
        setGpsError(errorMessages[error.code] || "Unknown location error");
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  const generateCustomerCode = async (): Promise<string> => {
    const { count } = await supabase
      .from("customers")
      .select("*", { count: "exact", head: true });
    const num = (count || 0) + 1;
    return `CUST-${num.toString().padStart(4, "0")}`;
  };

  const onSubmit = async (data: CustomerFormData) => {
    setIsLoading(true);
    try {
      // Generate customer code if not provided
      const code = data.code || (await generateCustomerCode());

      // Determine status based on role
      // Admins can create active customers, others create pending
      const status = role === "admin" ? "active" : "pending";

      const customerData = {
        name: data.name,
        code,
        phone: data.phone || null,
        email: data.email || null,
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        pincode: data.pincode || null,
        gst_number: data.gstin || null,
        notes: data.notes || null,
        lat: gpsLocation?.lat || null,
        lng: gpsLocation?.lng || null,
        status,
        created_by: user?.id,
        assigned_to: role === "sales_rep" ? user?.id : null,
      };

      const { error } = await supabase.from("customers").insert(customerData);

      if (error) throw error;

      if (status === "pending") {
        toast.success("Customer submitted for approval");
      } else {
        toast.success("Customer created successfully");
      }

      navigate("/customers");
    } catch (err: any) {
      console.error("Failed to create customer:", err);
      toast.error(err.message || "Failed to create customer");
    } finally {
      setIsLoading(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-white">Add New Customer</h1>
          <p className="text-slate-400">
            {role === "admin"
              ? "Create a new customer account"
              : "Submit for admin approval"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Business Information */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-400" />
              Business Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="name">Business Name *</Label>
                <Input
                  id="name"
                  {...register("name", {
                    required: "Business name is required",
                  })}
                  className="bg-slate-800 border-slate-700"
                  placeholder="Enter business name"
                />
                {errors.name && (
                  <p className="text-red-400 text-sm">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Customer Code</Label>
                <Input
                  id="code"
                  {...register("code")}
                  className="bg-slate-800 border-slate-700"
                  placeholder="Auto-generated if blank"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gstin">GSTIN</Label>
                <Input
                  id="gstin"
                  {...register("gstin", {
                    pattern: {
                      value:
                        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                      message: "Invalid GSTIN format",
                    },
                  })}
                  className="bg-slate-800 border-slate-700"
                  placeholder="22AAAAA0000A1Z5"
                />
                {errors.gstin && (
                  <p className="text-red-400 text-sm">{errors.gstin.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  {...register("phone")}
                  className="bg-slate-800 border-slate-700"
                  placeholder="9876543210"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="bg-slate-800 border-slate-700"
                  placeholder="business@example.com"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-400" />
              Address & Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address">Street Address</Label>
              <Textarea
                id="address"
                {...register("address")}
                className="bg-slate-800 border-slate-700 min-h-[80px]"
                placeholder="Enter street address"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  {...register("city")}
                  className="bg-slate-800 border-slate-700"
                  placeholder="City"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  {...register("state")}
                  className="bg-slate-800 border-slate-700"
                  placeholder="State"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pincode">PIN Code</Label>
                <Input
                  id="pincode"
                  {...register("pincode")}
                  className="bg-slate-800 border-slate-700"
                  placeholder="560001"
                />
              </div>
            </div>

            {/* GPS Location */}
            <div className="p-4 rounded-lg bg-slate-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white mb-1">
                    GPS Location
                  </p>
                  {isGettingLocation ? (
                    <div className="flex items-center gap-2 text-slate-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Getting location...</span>
                    </div>
                  ) : gpsLocation ? (
                    <div className="flex items-center gap-2 text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-mono">
                        {gpsLocation.lat.toFixed(6)},{" "}
                        {gpsLocation.lng.toFixed(6)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-yellow-400">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-sm">
                        {gpsError || "Location not captured"}
                      </span>
                    </div>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={getGPSLocation}
                  disabled={isGettingLocation}
                  className="border-slate-700"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  {gpsLocation ? "Refresh" : "Capture"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="bg-slate-900/60 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              {...register("notes")}
              className="bg-slate-800 border-slate-700 min-h-[100px]"
              placeholder="Any additional notes about this customer..."
            />
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/customers")}
            className="border-slate-700"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-600 to-indigo-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {role === "admin" ? "Create Customer" : "Submit for Approval"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
