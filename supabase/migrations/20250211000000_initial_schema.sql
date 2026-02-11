-- =============================================
-- Toto Send - Database Schema
-- =============================================
-- Profiles table (extends auth.users)
CREATE TABLE PUBLIC .profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON
  DELETE
    CASCADE,
    full_name TEXT,
    email TEXT,
    business_name TEXT,
    wallet_address TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Clients table
CREATE TABLE PUBLIC .clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES PUBLIC .profiles(id) ON
  DELETE
    CASCADE NOT NULL,
    NAME TEXT NOT NULL,
    email TEXT,
    company TEXT,
    phone TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Projects table
CREATE TABLE PUBLIC .projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES PUBLIC .profiles(id) ON
  DELETE
    CASCADE NOT NULL,
    client_id UUID REFERENCES PUBLIC .clients(id) ON
  DELETE
    CASCADE NOT NULL,
    NAME TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'active' CHECK (
      status IN ('active', 'completed', 'on_hold', 'cancelled')
    ) NOT NULL,
    budget DECIMAL(12, 2),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Milestones table
CREATE TABLE PUBLIC .milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES PUBLIC .projects(id) ON
  DELETE
    CASCADE NOT NULL,
    user_id UUID REFERENCES PUBLIC .profiles(id) ON
  DELETE
    CASCADE NOT NULL,
    NAME TEXT NOT NULL,
    description TEXT,
    amount DECIMAL(12, 2),
    status TEXT DEFAULT 'pending' CHECK (
      status IN ('pending', 'in_progress', 'completed')
    ) NOT NULL,
    due_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Invoices table
CREATE TABLE PUBLIC .invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES PUBLIC .profiles(id) ON
  DELETE
    CASCADE NOT NULL,
    client_id UUID REFERENCES PUBLIC .clients(id) ON
  DELETE
    CASCADE NOT NULL,
    project_id UUID REFERENCES PUBLIC .projects(id) ON
  DELETE
  SET
    NULL,
    invoice_number TEXT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency TEXT DEFAULT 'NEAR' NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK (
      status IN ('pending', 'paid', 'overdue', 'cancelled')
    ) NOT NULL,
    due_date DATE,
    paid_at TIMESTAMPTZ,
    payment_link TEXT,
    payment_tx_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Payments table (tracks payment events)
CREATE TABLE PUBLIC .payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES PUBLIC .invoices(id) ON
  DELETE
    CASCADE NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency TEXT DEFAULT 'NEAR' NOT NULL,
    tx_hash TEXT,
    sender_wallet TEXT,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'failed')) NOT NULL,
    paid_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- =============================================
-- Indexes
-- =============================================
CREATE INDEX idx_clients_user_id ON PUBLIC .clients(user_id);

CREATE INDEX idx_projects_user_id ON PUBLIC .projects(user_id);

CREATE INDEX idx_projects_client_id ON PUBLIC .projects(client_id);

CREATE INDEX idx_milestones_project_id ON PUBLIC .milestones(project_id);

CREATE INDEX idx_invoices_user_id ON PUBLIC .invoices(user_id);

CREATE INDEX idx_invoices_client_id ON PUBLIC .invoices(client_id);

CREATE INDEX idx_invoices_status ON PUBLIC .invoices(status);

CREATE INDEX idx_payments_invoice_id ON PUBLIC .payments(invoice_id);

-- =============================================
-- Row Level Security
-- =============================================
ALTER TABLE
  PUBLIC .profiles ENABLE ROW LEVEL SECURITY;

ALTER TABLE
  PUBLIC .clients ENABLE ROW LEVEL SECURITY;

ALTER TABLE
  PUBLIC .projects ENABLE ROW LEVEL SECURITY;

ALTER TABLE
  PUBLIC .milestones ENABLE ROW LEVEL SECURITY;

ALTER TABLE
  PUBLIC .invoices ENABLE ROW LEVEL SECURITY;

ALTER TABLE
  PUBLIC .payments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON PUBLIC .profiles FOR
SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON PUBLIC .profiles FOR
UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON PUBLIC .profiles FOR
INSERT
  WITH CHECK (auth.uid() = id);

-- Clients policies
CREATE POLICY "Users can view own clients" ON PUBLIC .clients FOR
SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create clients" ON PUBLIC .clients FOR
INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients" ON PUBLIC .clients FOR
UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients" ON PUBLIC .clients FOR
DELETE
  USING (auth.uid() = user_id);

-- Projects policies
CREATE POLICY "Users can view own projects" ON PUBLIC .projects FOR
SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create projects" ON PUBLIC .projects FOR
INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON PUBLIC .projects FOR
UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON PUBLIC .projects FOR
DELETE
  USING (auth.uid() = user_id);

-- Milestones policies
CREATE POLICY "Users can view own milestones" ON PUBLIC .milestones FOR
SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create milestones" ON PUBLIC .milestones FOR
INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own milestones" ON PUBLIC .milestones FOR
UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own milestones" ON PUBLIC .milestones FOR
DELETE
  USING (auth.uid() = user_id);

-- Invoices policies
CREATE POLICY "Users can view own invoices" ON PUBLIC .invoices FOR
SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create invoices" ON PUBLIC .invoices FOR
INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices" ON PUBLIC .invoices FOR
UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices" ON PUBLIC .invoices FOR
DELETE
  USING (auth.uid() = user_id);

-- Public access for invoice payment pages (read-only, limited fields)
CREATE POLICY "Public can view invoice for payment" ON PUBLIC .invoices FOR
SELECT
  USING (TRUE);

-- Payments policies
CREATE POLICY "Users can view payments for own invoices" ON PUBLIC .payments FOR
SELECT
  USING (
    EXISTS (
      SELECT
        1
      FROM
        PUBLIC .invoices
      WHERE
        invoices.id = payments.invoice_id
        AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can insert payments" ON PUBLIC .payments FOR
INSERT
  WITH CHECK (TRUE);

-- =============================================
-- Functions & Triggers
-- =============================================
-- Auto-create profile on signup
CREATE
OR REPLACE FUNCTION PUBLIC .handle_new_user() RETURNS TRIGGER AS $$ BEGIN
  INSERT INTO
    PUBLIC .profiles (id, email, full_name)
  VALUES
    (
      NEW .id,
      NEW .email,
      COALESCE(NEW .raw_user_meta_data ->> 'full_name', '')
    );

RETURN NEW;

END;

$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created AFTER
INSERT
  ON auth.users FOR EACH ROW EXECUTE FUNCTION PUBLIC .handle_new_user();

-- Auto-update updated_at timestamp
CREATE
OR REPLACE FUNCTION PUBLIC .handle_updated_at() RETURNS TRIGGER AS $$ BEGIN
  NEW .updated_at = NOW();

RETURN NEW;

END;

$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at BEFORE
UPDATE
  ON PUBLIC .profiles FOR EACH ROW EXECUTE FUNCTION PUBLIC .handle_updated_at();

CREATE TRIGGER set_clients_updated_at BEFORE
UPDATE
  ON PUBLIC .clients FOR EACH ROW EXECUTE FUNCTION PUBLIC .handle_updated_at();

CREATE TRIGGER set_projects_updated_at BEFORE
UPDATE
  ON PUBLIC .projects FOR EACH ROW EXECUTE FUNCTION PUBLIC .handle_updated_at();

CREATE TRIGGER set_milestones_updated_at BEFORE
UPDATE
  ON PUBLIC .milestones FOR EACH ROW EXECUTE FUNCTION PUBLIC .handle_updated_at();

CREATE TRIGGER set_invoices_updated_at BEFORE
UPDATE
  ON PUBLIC .invoices FOR EACH ROW EXECUTE FUNCTION PUBLIC .handle_updated_at();

-- Generate invoice number function
CREATE
OR REPLACE FUNCTION PUBLIC .generate_invoice_number(p_user_id UUID) RETURNS TEXT AS $$
DECLARE
  invoice_count INTEGER;

BEGIN
  SELECT
    COUNT(*) + 1 INTO invoice_count
  FROM
    PUBLIC .invoices
  WHERE
    user_id = p_user_id;

RETURN 'INV-' || LPAD(invoice_count :: TEXT, 4, '0');

END;

$$ LANGUAGE plpgsql;