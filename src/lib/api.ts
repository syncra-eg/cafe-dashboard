import type {
  OrdersResponse,
  FeedbackResponse,
  AnalyticsResponse,
  Feedback,
  QueueResponse,
  ReceiptsResponse,
} from "./types";

type RawRecord = Record<string, unknown>;

function pick(obj: RawRecord, ...keys: string[]): string {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") {
      return String(obj[k]);
    }
  }
  return "";
}

function trimKeys(raw: RawRecord): RawRecord {
  const out: RawRecord = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k.trim()] = typeof v === "string" ? v.trim() : v;
  }
  return out;
}

function normalizeFeedback(raw: RawRecord): Feedback {
  const r = trimKeys(raw);
  return {
    user_name: pick(
      r,
      "user_name", "User Name", "userName", "username",
      "name", "Name", "customer", "Customer"
    ),
    feedback_text: pick(
      r,
      "feedback_text", "Feedback Text", "feedbackText",
      "feedback", "Feedback", "text", "Text", "message", "Message", "comment", "Comment"
    ),
    sentiment: (pick(
      r,
      "sentiment", "Sentiment", "feeling", "Feeling"
    ) || "Neutral") as Feedback["sentiment"],
    date: pick(r, "date", "Date"),
    time: pick(r, "time", "Time"),
  };
}

const BASE = "https://n8n-utdv.srv1534249.hstgr.cloud/webhook/syncra";
const ORDERS_URL        = `${BASE}/orders`;
const APPROVE_URL       = `${BASE}/approve-order`;
const FEEDBACK_URL      = `${BASE}/feedback`;
const ANALYTICS_URL     = `${BASE}/analytics`;
const QUEUE_URL         = `${BASE}/queue`;
const COMPLETE_QUEUE_URL = `${BASE}/complete-queue`;
const RECEIPTS_URL      = `${BASE}/receipts`;
const TOGGLE_PAYMENT_URL = `${BASE}/toggle-payment`;

function normalizeOrder(raw: RawRecord): RawRecord {
  const r = trimKeys(raw);
  // Probe all likely column name variants the sheet or n8n may send
  const raw_approved = pick(
    r,
    "is_approved", "Is Approved", "Is_Approved", "isApproved", "IsApproved",
    "is approved", "approved", "Approved", "status", "Status"
  ).trim().toUpperCase();
  if (raw_approved === "TRUE") r.is_approved = "TRUE";
  else if (raw_approved === "REJECTED" || raw_approved === "REJECT") r.is_approved = "REJECTED";
  else r.is_approved = "FALSE"; // covers "Pending", "FALSE", "", or anything else
  // Ensure order_id is always a string
  r.order_id = String(r.order_id ?? r.row_number ?? "");
  r.user_message = pick(r, "user_message", "User Message", "userMessage", "message", "Message") || "";
  return r;
}

export async function getOrders(): Promise<OrdersResponse> {
  const res = await fetch(ORDERS_URL, { cache: "no-store" });
  const json = await res.json();
  if (json?.data?.length > 0) {
    console.log("[Orders] raw first item keys:", Object.keys(json.data[0]));
    console.log("[Orders] raw first item:", json.data[0]);
    json.data = (json.data as RawRecord[]).map(normalizeOrder);
  }
  return json;
}

export async function getFeedback(): Promise<FeedbackResponse> {
  const res = await fetch(FEEDBACK_URL, { cache: "no-store" });
  const json = await res.json();

  if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
    console.log("[Feedback] raw first item keys:", Object.keys(json.data[0]));
    console.log("[Feedback] raw first item:", json.data[0]);
    json.data = (json.data as RawRecord[]).map(normalizeFeedback);
  }

  return json;
}

export async function getAnalytics(): Promise<AnalyticsResponse> {
  const res = await fetch(ANALYTICS_URL, { cache: "no-store" });
  return res.json();
}

export async function approveOrder(
  order_id: string,
  action: "accept" | "reject"
): Promise<{ success: boolean; [key: string]: unknown }> {
  const payload = { order_id, action };
  console.log("[Approve] sending:", payload);
  const res = await fetch(APPROVE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  console.log("[Approve] response:", json);
  return json;
}

function normalizeQueueItem(raw: RawRecord): RawRecord {
  const r = trimKeys(raw);
  r.order_details = pick(r, "order_details", "Order Details", "orderDetails", "details", "Details", "item", "Item") || "";
  r.user_message  = pick(r, "user_message",  "User Message",  "userMessage",  "message", "Message") || "";
  r.order_id      = String(r.order_id ?? r.row_number ?? "");
  return r;
}

export async function getQueue(): Promise<QueueResponse> {
  const res = await fetch(QUEUE_URL, { cache: "no-store" });
  const json = await res.json();
  if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
    json.data = (json.data as RawRecord[]).map(normalizeQueueItem);
  }
  return json;
}

export async function completeQueue(
  order_id: string
): Promise<{ success: boolean; [key: string]: unknown }> {
  const payload = { order_id };
  console.log("[Complete Queue] sending:", payload);
  const res = await fetch(COMPLETE_QUEUE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  console.log("[Complete Queue] response:", json);
  return json;
}

function normalizeReceipt(raw: RawRecord): RawRecord {
  const r = trimKeys(raw);
  // receipt_id — sheet has a typo "reciept_id"
  r.receipt_id = pick(r, "reciept_id", "receipt_id", "Receipt ID", "receiptId", "ReceiptId");
  // order_id — sheet also uses the same "reciept_id" key
  r.order_id = pick(r, "reciept_id", "order_id", "Order ID", "orderId", "OrderId");
  // is_paid
  const rawPaid = String(
    r.is_paid ?? r["Is Paid"] ?? r["isPaid"] ?? ""
  ).trim().toUpperCase();
  r.is_paid = rawPaid === "TRUE" ? "TRUE" : "FALSE";
  return r;
}

export async function getReceipts(): Promise<ReceiptsResponse> {
  const res = await fetch(RECEIPTS_URL, { cache: "no-store" });
  const json = await res.json();
  if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
    console.log("[Receipts] raw first item keys:", Object.keys(json.data[0]));
    console.log("[Receipts] raw first item:", json.data[0]);
    json.data = (json.data as RawRecord[]).map(normalizeReceipt);
  }
  return json;
}

export async function togglePayment(
  receipt_id: string,
  is_paid: "TRUE" | "FALSE"
): Promise<{ success: boolean; [key: string]: unknown }> {
  const payload = { receipt_id, is_paid };
  console.log("[Toggle Payment] sending:", payload);
  const res = await fetch(TOGGLE_PAYMENT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  console.log("[Toggle Payment] response:", json);
  return json;
}
