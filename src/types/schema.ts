export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  updated_at: string | null;
  created_at: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string | null;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  category_id: string | null;
  theme_tags: string[] | null;
  images: string[] | null;
  created_at: string | null;
}

export interface Discount {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  value: number;
  active: boolean;
  expires_at: string | null;
  created_at: string | null;
}

export interface Order {
  id: string;
  user_id: string | null;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_price: number;
  shipping_address: Record<string, unknown>;
  shipping_fee: number;
  tax: number;
  discount_code: string | null;
  created_at: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  quantity: number;
  price: number;
  created_at: string | null;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  quantity_change: number;
  reason: string | null;
  created_at: string | null;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  cover_image: string | null;
  author_id: string | null;
  published_at: string | null;
  created_at: string | null;
}

export type TableName =
  | 'profiles'
  | 'categories'
  | 'products'
  | 'discounts'
  | 'orders'
  | 'order_items'
  | 'inventory_logs'
  | 'posts';

export interface TableMeta {
  name: TableName;
  label: string;
  icon: string;
  columns: ColumnMeta[];
  foreignKeys?: ForeignKeyMeta[];
}

export interface ColumnMeta {
  key: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'timestamp' | 'json' | 'array' | 'select' | 'uuid' | 'textarea';
  required?: boolean;
  readonly?: boolean;
  options?: string[];
  fkTable?: TableName;
  fkLabelKey?: string;
}

export interface ForeignKeyMeta {
  column: string;
  refTable: TableName;
  labelKey: string;
}
