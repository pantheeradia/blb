// Category is now a dynamic slug referencing the `categories` table.
export type ProductCategory = string;

export interface WeightOption {
  label: string;
  price: number;
}

export interface InstantPremixVariant {
  name: string;
  weight: string;
  sellingPrice: number;
  regularPrice: number | null;
}

export interface InstantPremixOptions {
  productType: string | null;
  variants: InstantPremixVariant[];
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  // Resolved display label + field-visibility flags for the product's category.
  categoryLabel?: string;
  showWeight?: boolean;
  showRoast?: boolean;
  showBlend?: boolean;
  showNotes?: boolean;
  price: number;
  regularPrice?: number;
  images: string[];
  tags: string[];
  inStock: boolean;
  visible: boolean;
  // When true, the product is shown in the shop but locked/translucent and
  // cannot be purchased yet.
  comingSoon?: boolean;
  weight?: string;
  notes?: string[];
  // One or more roast levels (e.g. ["Medium", "Dark"]) — a product can carry
  // more than one, per the filter guide (e.g. South Indian Filter Coffee).
  roast?: string[];
  blend?: string;
  // Admin-configured selectable options for ground coffee.
  weightOptions?: WeightOption[];
  brewingEquipmentOptions?: string[];
  // Admin-configured options for instant premix.
  options?: InstantPremixOptions;
}

export interface CartItem {
  product: Product;
  quantity: number;
  // Customer-selected options (ground coffee only).
  selectedWeight?: string;
  // Unit price for the chosen weight variant; overrides product.price when set.
  selectedWeightPrice?: number;
  selectedEquipment?: string;
  // Customer-selected variant (instant premix only).
  selectedVariant?: string;
  // Unit price for the chosen variant; overrides product.price when set.
  selectedVariantPrice?: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled";
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    state: string;
  };
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
}
