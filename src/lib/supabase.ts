import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface Order {
  id?: string;
  created_at?: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  items: OrderItem[];
  total: number;
  status?: string;
}

export interface OrderItem {
  name: string;
  color: string;
  size: string;
  qty: number;
  price: number;
}
