export type MemberRole = 'admin' | 'member';
export type ChoreRecurrence = 'daily' | 'weekly' | 'once';
export type ChoreStatus = 'open' | 'pending' | 'approved' | 'rejected';
export type FulfillmentType = 'auto' | 'manual';
export type RedemptionStatus = 'requested' | 'fulfilled';
export type LedgerSource = 'chore' | 'redemption' | 'adjustment';

export interface Member {
  id: string;
  household_id: string;
  name: string;
  avatar: string;
  role: MemberRole;
  is_active: boolean;
  created_at: string;
}

export interface Chore {
  id: string;
  household_id: string;
  title: string;
  description: string | null;
  points_value: number;
  assigned_to: string | null;
  recurrence: ChoreRecurrence;
  due_date: string | null;
  status: ChoreStatus;
  photo_proof_url: string | null;
  created_by: string;
  last_reset_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Prize {
  id: string;
  household_id: string;
  title: string;
  description: string | null;
  point_cost: number;
  stock_limit: number | null;
  fulfillment_type: FulfillmentType;
  image: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export interface Redemption {
  id: string;
  household_id: string;
  user_id: string;
  prize_id: string;
  points_spent: number;
  status: RedemptionStatus;
  created_at: string;
  fulfilled_at: string | null;
}

export interface LedgerEntry {
  id: string;
  household_id: string;
  user_id: string;
  source_type: LedgerSource;
  source_id: string | null;
  amount: number;
  note: string | null;
  created_at: string;
}

export interface MemberBalance {
  user_id: string;
  balance: number;
}
