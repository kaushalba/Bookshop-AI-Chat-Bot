export type UserRole = 'customer' | 'staff';

export interface Branch {
  id: string;
  name: string;
  address: string;
  hours: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  description: string;
  language: string;
  price: number;
  created_at: string;
  updated_at: string;
}

export interface Stock {
  id: string;
  book_id: string;
  branch_id: string;
  quantity: number;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface BranchStockEntry {
  branch_id: string;
  branch_name: string;
  address: string;
  hours: string;
  phone: string;
  quantity: number;
}

export interface BookWithStock extends Book {
  total_stock: number;
  branch_stock: BranchStockEntry[];
}
