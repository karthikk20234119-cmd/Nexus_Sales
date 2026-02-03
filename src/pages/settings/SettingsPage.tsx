import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Lock,
  Building,
  Save,
  Loader2,
  DollarSign,
  Hash,
  Percent,
  Shield,
  Upload,
} from "lucide-react";
import { AdminOnly } from "@/components/auth/RoleGuard";
import { toast } from "sonner";

interface CompanySettings {
  company_name: string;
  company_logo: string;
  currency: string;
  currency_symbol: string;
  vat_enabled: boolean;
  vat_rate: number;
  order_prefix: string;
  max_discount: number;
}

export default function SettingsPage() {
  const { profile, role, refreshProfile } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isSavingCompany, setIsSavingCompany] = useState(false);

  // Profile state
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Company settings state
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    company_name: "Nexus Sales",
    company_logo: "",
    currency: "INR",
    currency_symbol: "₹",
    vat_enabled: true,
    vat_rate: 18,
    order_prefix: "ORD",
    max_discount: 25,
  });

  useEffect(() => {
    if (role === "admin") {
      loadCompanySettings();
    }
  }, [role]);

  const loadCompanySettings = async () => {
    try {
      const { data } = await supabase
        .from("company_settings")
        .select("*")
        .single();

      if (data) {
        setCompanySettings({
          company_name: data.company_name || "Nexus Sales",
          company_logo: data.company_logo || "",
          currency: data.currency || "INR",
          currency_symbol: data.currency_symbol || "₹",
          vat_enabled: data.vat_enabled ?? true,
          vat_rate: data.vat_rate || 18,
          order_prefix: data.order_prefix || "ORD",
          max_discount: data.max_discount || 25,
        });
      }
    } catch (err) {
      // Settings table might not exist - use defaults
      console.log("Using default company settings");
    }
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const handleSaveProfile = async () => {
    if (!profile?.id) return;

    setIsSavingProfile(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          phone: phone,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (error) throw error;

      await refreshProfile();
      toast.success("Profile updated successfully!");
    } catch (err) {
      console.error("Failed to update profile:", err);
      toast.error("Failed to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully!");
    } catch (err: any) {
      console.error("Failed to update password:", err);
      toast.error(err.message || "Failed to update password");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleSaveCompanySettings = async () => {
    setIsSavingCompany(true);
    try {
      // Upsert company settings (insert or update)
      const { error } = await supabase.from("company_settings").upsert({
        id: 1, // Single row for settings
        ...companySettings,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      toast.success("Company settings saved!");
    } catch (err: any) {
      console.error("Failed to save company settings:", err);
      // If table doesn't exist, show a different message
      if (err.code === "42P01") {
        toast.error(
          "Company settings table not found. Please run the migration.",
        );
      } else {
        toast.error("Failed to save company settings");
      }
    } finally {
      setIsSavingCompany(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="text-gray-500 dark:text-slate-400 mt-1">
          Manage your account and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-gray-100 dark:bg-slate-800 p-1">
          <TabsTrigger
            value="profile"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
          >
            <User className="w-4 h-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
          >
            <Lock className="w-4 h-4 mr-2" />
            Security
          </TabsTrigger>
          <AdminOnly>
            <TabsTrigger
              value="company"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900"
            >
              <Building className="w-4 h-4 mr-2" />
              Company
            </TabsTrigger>
          </AdminOnly>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Information
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-slate-400">
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-20 h-20 border-2 border-gray-200 dark:border-slate-700">
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xl">
                    {profile?.full_name ? getInitials(profile.full_name) : "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {profile?.full_name}
                  </h3>
                  <p className="text-gray-500 dark:text-slate-400">
                    {profile?.email}
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-400 capitalize mt-1 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    {profile?.role?.replace("_", " ")}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 dark:text-slate-300">
                    Full Name
                  </Label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 dark:text-slate-300">
                    Phone
                  </Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 dark:text-slate-300">
                  Email
                </Label>
                <Input
                  value={profile?.email || ""}
                  disabled
                  className="bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400"
                />
                <p className="text-xs text-gray-400 dark:text-slate-500">
                  Email cannot be changed
                </p>
              </div>
              <Button
                onClick={handleSaveProfile}
                disabled={isSavingProfile}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSavingProfile ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Change Password
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-slate-400">
                Update your password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700 dark:text-slate-300">
                  Current Password
                </Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                  placeholder="Enter current password"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 dark:text-slate-300">
                    New Password
                  </Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                    placeholder="Enter new password"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 dark:text-slate-300">
                    Confirm Password
                  </Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400 dark:text-slate-500">
                Password must be at least 8 characters long
              </p>
              <Button
                onClick={handleChangePassword}
                disabled={isSavingPassword}
                variant="outline"
                className="border-gray-200 dark:border-slate-700"
              >
                {isSavingPassword ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4 mr-2" />
                )}
                Update Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Company Tab (Admin Only) */}
        <AdminOnly>
          <TabsContent value="company" className="space-y-6">
            {/* Company Info */}
            <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Company Information
                </CardTitle>
                <CardDescription className="text-gray-500 dark:text-slate-400">
                  Configure your company details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 dark:text-slate-300">
                    Company Name
                  </Label>
                  <Input
                    value={companySettings.company_name}
                    onChange={(e) =>
                      setCompanySettings((prev) => ({
                        ...prev,
                        company_name: e.target.value,
                      }))
                    }
                    className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                    placeholder="Your Company Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 dark:text-slate-300">
                    Company Logo URL
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={companySettings.company_logo}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({
                          ...prev,
                          company_logo: e.target.value,
                        }))
                      }
                      className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                      placeholder="https://example.com/logo.png"
                    />
                    <Button
                      variant="outline"
                      className="border-gray-200 dark:border-slate-700"
                      disabled
                    >
                      <Upload className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-slate-500">
                    Enter a URL for your company logo
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Currency & VAT */}
            <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Currency & VAT Settings
                </CardTitle>
                <CardDescription className="text-gray-500 dark:text-slate-400">
                  Configure currency and tax settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-700 dark:text-slate-300">
                      Currency
                    </Label>
                    <Select
                      value={companySettings.currency}
                      onValueChange={(value) => {
                        const symbols: Record<string, string> = {
                          INR: "₹",
                          USD: "$",
                          EUR: "€",
                          GBP: "£",
                        };
                        setCompanySettings((prev) => ({
                          ...prev,
                          currency: value,
                          currency_symbol: symbols[value] || value,
                        }));
                      }}
                    >
                      <SelectTrigger className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">
                          INR - Indian Rupee (₹)
                        </SelectItem>
                        <SelectItem value="USD">USD - US Dollar ($)</SelectItem>
                        <SelectItem value="EUR">EUR - Euro (€)</SelectItem>
                        <SelectItem value="GBP">
                          GBP - British Pound (£)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 dark:text-slate-300">
                      Currency Symbol
                    </Label>
                    <Input
                      value={companySettings.currency_symbol}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({
                          ...prev,
                          currency_symbol: e.target.value,
                        }))
                      }
                      className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                      maxLength={3}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-slate-800/50">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Enable VAT
                    </p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      Add VAT calculation to orders
                    </p>
                  </div>
                  <Switch
                    checked={companySettings.vat_enabled}
                    onCheckedChange={(checked) =>
                      setCompanySettings((prev) => ({
                        ...prev,
                        vat_enabled: checked,
                      }))
                    }
                  />
                </div>
                {companySettings.vat_enabled && (
                  <div className="space-y-2">
                    <Label className="text-gray-700 dark:text-slate-300">
                      VAT Rate (%)
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={companySettings.vat_rate}
                        onChange={(e) =>
                          setCompanySettings((prev) => ({
                            ...prev,
                            vat_rate: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white w-32"
                        min={0}
                        max={100}
                        step={0.5}
                      />
                      <span className="text-gray-500 dark:text-slate-400">
                        %
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Settings */}
            <Card className="bg-white dark:bg-slate-900/60 border-gray-200 dark:border-slate-800 shadow-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Hash className="w-5 h-5" />
                  Order Settings
                </CardTitle>
                <CardDescription className="text-gray-500 dark:text-slate-400">
                  Configure order numbering and discounts
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-700 dark:text-slate-300">
                      Order Number Prefix
                    </Label>
                    <Input
                      value={companySettings.order_prefix}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({
                          ...prev,
                          order_prefix: e.target.value.toUpperCase(),
                        }))
                      }
                      className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                      placeholder="ORD"
                      maxLength={10}
                    />
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      Example: {companySettings.order_prefix}-2024-001234
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 dark:text-slate-300">
                      Maximum Discount (%)
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={companySettings.max_discount}
                        onChange={(e) =>
                          setCompanySettings((prev) => ({
                            ...prev,
                            max_discount: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white"
                        min={0}
                        max={100}
                        step={1}
                      />
                      <Percent className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                    </div>
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      Maximum discount sales reps can apply
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSaveCompanySettings}
                disabled={isSavingCompany}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSavingCompany ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Company Settings
              </Button>
            </div>
          </TabsContent>
        </AdminOnly>
      </Tabs>
    </div>
  );
}
