export type Order = {
  date: string;
  time: string;
  user_id: string;
  user_name: string;
  item: string;
  quantity: number;
  price_per_item: number;
  total_price: number;
  is_approved: string;
  row_number: number;
  order_id: string;
  user_message: string;
};

export type Feedback = {
  user_name: string;
  feedback_text: string;
  sentiment: "Positive" | "Negative" | "Neutral";
  date: string;
  time: string;
};

export type Receipt = {
  date: string;
  time: string;
  user_id: string;
  user_name: string;
  order_details: string;
  grand_total: number;
  user_message: string;
  get_feedback: string;
  order_id: string;
  receipt_id: string;
  is_paid: string;
};

export type QueueItem = {
  order_id: string;
  user_name: string;
  item: string;
  order_details: string;
  user_message: string;
  quantity: number;
  total_price: number;
  date: string;
  time: string;
  is_done: string;
};

export type OrdersResponse = {
  success: boolean;
  count: number;
  data: (Omit<Order, "row_number"> & { row_number?: number })[];
};

export type FeedbackSummary = {
  positive: number;
  negative: number;
  neutral: number;
  negative_rate: number;
};

export type FeedbackResponse = {
  success: boolean;
  count: number;
  summary: FeedbackSummary;
  data: Feedback[];
};

export type AnalyticsKPIs = {
  total_revenue: number;
  total_orders: number;
  avg_order_value: number;
  unique_customers: number;
  feedback_rate: number;
};

export type AnalyticsResponse = {
  success: boolean;
  kpis: AnalyticsKPIs;
  revenue_by_customer: { name: string; total: number }[];
  orders_over_time: { hour: string; count: number }[];
  top_items: { item: string; count: number; percentage: number }[];
  receipts: Receipt[];
};

export type QueueResponse = {
  success: boolean;
  count: number;
  data: QueueItem[];
};

export type ReceiptsResponse = {
  success: boolean;
  count: number;
  data: Receipt[];
};
