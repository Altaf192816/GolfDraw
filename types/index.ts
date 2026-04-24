export type UserRole = "user" | "admin";
export type SubscriptionStatus = "active" | "inactive" | "cancelled" | "lapsed";
export type SubscriptionPlan = "monthly" | "yearly";
export type DrawStatus = "pending" | "simulated" | "published";
export type DrawMode = "random" | "algorithmic";
export type MatchType = "five_match" | "four_match" | "three_match";
export type VerificationStatus = "pending" | "approved" | "rejected";
export type PayoutStatus = "pending" | "paid";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  charity_id: string | null;
  charity_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  plan: SubscriptionPlan | null;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  score_date: string;
  created_at: string;
  updated_at: string;
}

export interface CharityEvent {
  title: string;
  date: string;
  location: string;
}

export interface Charity {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  website: string | null;
  events: CharityEvent[];
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Draw {
  id: string;
  title: string;
  status: DrawStatus;
  draw_mode: DrawMode;
  draw_numbers: number[] | null;
  pool_total: number;
  jackpot_carried_over: number;
  five_match_pool: number;
  four_match_pool: number;
  three_match_pool: number;
  scheduled_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Winner {
  id: string;
  draw_id: string;
  user_id: string;
  match_type: MatchType;
  matched_numbers: number[];
  prize_amount: number;
  proof_url: string | null;
  verification_status: VerificationStatus;
  payout_status: PayoutStatus;
  created_at: string;
  updated_at: string;
}

export interface CharityContribution {
  id: string;
  user_id: string;
  charity_id: string;
  amount: number;
  percentage: number;
  subscription_period_start: string | null;
  subscription_period_end: string | null;
  created_at: string;
}

// Joined types for UI
export interface WinnerWithProfile extends Winner {
  profiles: Pick<Profile, "full_name" | "email">;
}

export interface ScoreWithUser extends Score {
  profiles: Pick<Profile, "full_name" | "email">;
}

export interface SubscriptionWithProfile extends Subscription {
  profiles: Pick<Profile, "full_name" | "email">;
}
