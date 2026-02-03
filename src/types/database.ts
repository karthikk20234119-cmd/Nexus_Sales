export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      app_settings: {
        Row: {
          description: string | null;
          id: string;
          key: string;
          updated_at: string;
          value: string;
        };
        Insert: {
          description?: string | null;
          id?: string;
          key: string;
          updated_at?: string;
          value: string;
        };
        Update: {
          description?: string | null;
          id?: string;
          key?: string;
          updated_at?: string;
          value?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          created_at: string;
          id: string;
          ip_address: string | null;
          new_data: Json | null;
          old_data: Json | null;
          record_id: string | null;
          table_name: string;
          user_agent: string | null;
          user_id: string | null;
        };
        Insert: {
          action: string;
          created_at?: string;
          id?: string;
          ip_address?: string | null;
          new_data?: Json | null;
          old_data?: Json | null;
          record_id?: string | null;
          table_name: string;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          created_at?: string;
          id?: string;
          ip_address?: string | null;
          new_data?: Json | null;
          old_data?: Json | null;
          record_id?: string | null;
          table_name?: string;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      brands: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          logo_url: string | null;
          name: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          logo_url?: string | null;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          logo_url?: string | null;
          name?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          name: string;
          parent_id: string | null;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          parent_id?: string | null;
          sort_order?: number;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          parent_id?: string | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      customers: {
        Row: {
          address: string | null;
          assigned_to: string | null;
          city: string | null;
          code: string;
          created_at: string;
          credit_limit: number;
          email: string | null;
          gst_number: string | null;
          id: string;
          lat: number | null;
          lng: number | null;
          name: string;
          notes: string | null;
          outstanding_balance: number;
          phone: string;
          pincode: string | null;
          price_list_id: string | null;
          state: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          address?: string | null;
          assigned_to?: string | null;
          city?: string | null;
          code: string;
          created_at?: string;
          credit_limit?: number;
          email?: string | null;
          gst_number?: string | null;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          name: string;
          notes?: string | null;
          outstanding_balance?: number;
          phone: string;
          pincode?: string | null;
          price_list_id?: string | null;
          state?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          assigned_to?: string | null;
          city?: string | null;
          code?: string;
          created_at?: string;
          credit_limit?: number;
          email?: string | null;
          gst_number?: string | null;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          name?: string;
          notes?: string | null;
          outstanding_balance?: number;
          phone?: string;
          pincode?: string | null;
          price_list_id?: string | null;
          state?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      inventory_ledger: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          notes: string | null;
          order_id: string | null;
          product_id: string;
          qty_after: number;
          qty_before: number;
          qty_change: number;
          reason: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          notes?: string | null;
          order_id?: string | null;
          product_id: string;
          qty_after: number;
          qty_before: number;
          qty_change: number;
          reason: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          notes?: string | null;
          order_id?: string | null;
          product_id?: string;
          qty_after?: number;
          qty_before?: number;
          qty_change?: number;
          reason?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          created_at: string;
          discount_pct: number;
          id: string;
          line_total: number;
          order_id: string;
          product_id: string;
          product_name: string;
          product_sku: string;
          quantity: number;
          unit_price: number;
          vat_rate: number;
        };
        Insert: {
          created_at?: string;
          discount_pct?: number;
          id?: string;
          line_total?: number;
          order_id: string;
          product_id: string;
          product_name: string;
          product_sku: string;
          quantity: number;
          unit_price: number;
          vat_rate?: number;
        };
        Update: {
          created_at?: string;
          discount_pct?: number;
          id?: string;
          line_total?: number;
          order_id?: string;
          product_id?: string;
          product_name?: string;
          product_sku?: string;
          quantity?: number;
          unit_price?: number;
          vat_rate?: number;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          created_at: string;
          customer_id: string;
          delivery_date: string | null;
          discount_amount: number;
          discount_pct: number;
          grand_total: number;
          id: string;
          is_synced: boolean;
          lat: number | null;
          lng: number | null;
          notes: string | null;
          order_number: string;
          rejection_reason: string | null;
          sales_rep_id: string;
          signature_url: string | null;
          status: string;
          subtotal: number;
          updated_at: string;
          vat_amount: number;
          vat_method: string;
        };
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          created_at?: string;
          customer_id: string;
          delivery_date?: string | null;
          discount_amount?: number;
          discount_pct?: number;
          grand_total?: number;
          id?: string;
          is_synced?: boolean;
          lat?: number | null;
          lng?: number | null;
          notes?: string | null;
          order_number?: string;
          rejection_reason?: string | null;
          sales_rep_id: string;
          signature_url?: string | null;
          status?: string;
          subtotal?: number;
          updated_at?: string;
          vat_amount?: number;
          vat_method?: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          created_at?: string;
          customer_id?: string;
          delivery_date?: string | null;
          discount_amount?: number;
          discount_pct?: number;
          grand_total?: number;
          id?: string;
          is_synced?: boolean;
          lat?: number | null;
          lng?: number | null;
          notes?: string | null;
          order_number?: string;
          rejection_reason?: string | null;
          sales_rep_id?: string;
          signature_url?: string | null;
          status?: string;
          subtotal?: number;
          updated_at?: string;
          vat_amount?: number;
          vat_method?: string;
        };
        Relationships: [];
      };
      price_list_items: {
        Row: {
          created_at: string;
          id: string;
          price_list_id: string;
          product_id: string;
          special_price: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          price_list_id: string;
          product_id: string;
          special_price: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          price_list_id?: string;
          product_id?: string;
          special_price?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      price_lists: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          is_default: boolean;
          name: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          name: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          created_at: string;
          id: string;
          image_url: string;
          is_primary: boolean;
          product_id: string;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          image_url: string;
          is_primary?: boolean;
          product_id: string;
          sort_order?: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_url?: string;
          is_primary?: boolean;
          product_id?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      products: {
        Row: {
          base_price: number;
          barcode: string | null;
          brand_id: string | null;
          category_id: string | null;
          cost_price: number | null;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          low_stock_threshold: number;
          name: string;
          sku: string;
          stock_qty: number;
          unit: string;
          updated_at: string;
          vat_rate: number;
        };
        Insert: {
          base_price: number;
          barcode?: string | null;
          brand_id?: string | null;
          category_id?: string | null;
          cost_price?: number | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          low_stock_threshold?: number;
          name: string;
          sku: string;
          stock_qty?: number;
          unit?: string;
          updated_at?: string;
          vat_rate?: number;
        };
        Update: {
          base_price?: number;
          barcode?: string | null;
          brand_id?: string | null;
          category_id?: string | null;
          cost_price?: number | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          low_stock_threshold?: number;
          name?: string;
          sku?: string;
          stock_qty?: number;
          unit?: string;
          updated_at?: string;
          vat_rate?: number;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          is_active: boolean;
          max_discount: number;
          phone: string | null;
          role: string;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          email: string;
          full_name: string;
          id: string;
          is_active?: boolean;
          max_discount?: number;
          phone?: string | null;
          role?: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          max_discount?: number;
          phone?: string | null;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      sales_targets: {
        Row: {
          achieved_amount: number;
          created_at: string;
          id: string;
          target_amount: number;
          target_month: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          achieved_amount?: number;
          created_at?: string;
          id?: string;
          target_amount: number;
          target_month: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          achieved_amount?: number;
          created_at?: string;
          id?: string;
          target_amount?: number;
          target_month?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_favorites: {
        Row: {
          created_at: string;
          id: string;
          product_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          product_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          product_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

// Helper types for easier usage
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Brand = Database["public"]["Tables"]["brands"]["Row"];
export type Customer = Database["public"]["Tables"]["customers"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type PriceList = Database["public"]["Tables"]["price_lists"]["Row"];
export type PriceListItem =
  Database["public"]["Tables"]["price_list_items"]["Row"];
export type InventoryLedger =
  Database["public"]["Tables"]["inventory_ledger"]["Row"];
export type AuditLog = Database["public"]["Tables"]["audit_logs"]["Row"];
export type AppSetting = Database["public"]["Tables"]["app_settings"]["Row"];
export type SalesTarget = Database["public"]["Tables"]["sales_targets"]["Row"];
export type UserFavorite =
  Database["public"]["Tables"]["user_favorites"]["Row"];
export type ProductImage =
  Database["public"]["Tables"]["product_images"]["Row"];

// User role type
export type UserRole = "admin" | "sales_rep";

// Order status type
export type OrderStatus =
  | "draft"
  | "submitted"
  | "approved"
  | "rejected"
  | "delivered"
  | "cancelled";

// Customer status type
export type CustomerStatus = "pending" | "active" | "blocked";

// VAT method type
export type VatMethod = "inclusive" | "exclusive";

// Inventory reason type
export type InventoryReason =
  | "receiving"
  | "order_approved"
  | "adjustment"
  | "return"
  | "damage"
  | "initial";

// Product with relations
export interface ProductWithRelations extends Product {
  category?: Category | null;
  brand?: Brand | null;
  images?: ProductImage[];
}

// Order with relations
export interface OrderWithRelations extends Order {
  customer?: Customer;
  sales_rep?: Profile;
  items?: OrderItem[];
}

// Customer with relations
export interface CustomerWithRelations extends Customer {
  assigned_rep?: Profile;
  price_list?: PriceList;
}
