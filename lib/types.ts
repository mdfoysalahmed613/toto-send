export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  business_name: string | null;
  wallet_address: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Client = {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  company: string | null;
  phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  user_id: string;
  client_id: string;
  name: string;
  description: string | null;
  status: "active" | "completed" | "on_hold" | "cancelled";
  budget: number | null;
  created_at: string;
  updated_at: string;
  client?: Client;
};

export type Milestone = {
  id: string;
  project_id: string;
  user_id: string;
  name: string;
  description: string | null;
  amount: number | null;
  status: "pending" | "in_progress" | "completed";
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

export type Invoice = {
  id: string;
  user_id: string;
  client_id: string;
  project_id: string | null;
  invoice_number: string;
  amount: number;
  currency: string;
  description: string | null;
  status: "pending" | "paid" | "overdue" | "cancelled";
  due_date: string | null;
  paid_at: string | null;
  payment_link: string | null;
  payment_tx_hash: string | null;
  created_at: string;
  updated_at: string;
  client?: Client;
  project?: Project;
};

export type Payment = {
  id: string;
  invoice_id: string;
  amount: number;
  currency: string;
  tx_hash: string | null;
  sender_wallet: string | null;
  status: "pending" | "confirmed" | "failed";
  paid_at: string;
  created_at: string;
  invoice?: Invoice;
};
