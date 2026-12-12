export type BatchKind = "meat" | "egg";
export const BATCH_KIND_LABELS: Record<BatchKind, string> = {
  meat: "गावरान वजन बॅच",
  egg: "गावरान अंडी बॅच",
};

export type Batch = {
  id: string;
  name: string;
  breed: string;
  /** Date the batch arrived on the farm, YYYY-MM-DD */
  startDate: string;
  /** Bird age in days on startDate */
  ageAtStartDays: number;
  birdCount: number;
  status?: "active" | "completed";
  /** "meat" = गावरान वजन बॅच, "egg" = गावरान अंडी बॅच; old batches without it count as meat */
  kind?: BatchKind;
  /** Weighings, oldest first; the last one is the batch's current weight */
  weights?: { date: string; g: number }[];
  avgWeightG?: number;
  purchaseCost?: number;
  note: string;
};

export type DailyEntry = {
  id: string;
  date: string;
  /** "" when not tied to a batch */
  batchId: string;
  eggs: number;
  brokenEggs: number;
  homeEggs?: number;
  feedUsedKg: number;
  feedType?: string;
  mortality: number;
  note: string;
};

export type PayMode = "cash" | "bank";

export type FeedPurchase = {
  id: string;
  date: string;
  feedType: string;
  qtyKg: number;
  ratePerKg: number;
  total: number;
  /** Amount paid at purchase; when omitted, treated as fully paid */
  paid?: number;
  payMode?: PayMode;
  supplier: string;
};

export type Expense = {
  id: string;
  date: string;
  category: string;
  title: string;
  amount: number;
  paid: number;
  payMode?: PayMode;
  supplier: string;
  note: string;
  batchId?: string;
};

export type SupplierPayment = {
  id: string;
  date: string;
  supplier: string;
  amount: number;
  payMode?: PayMode;
  note: string;
};

export type FarmTask = {
  id: string;
  title: string;
  dueDate: string;
  doneDate: string;
  note: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  village: string;
};

export type SaleItem = "eggs" | "birds" | "manure" | "other";

export type Sale = {
  id: string;
  date: string;
  /** "" for a walk-in cash sale */
  customerId: string;
  item: SaleItem;
  /** "" unless item is birds */
  batchId: string;
  qty: number;
  rate: number;
  total: number;
  paid: number;
  payMode?: PayMode;
  note: string;
  /** Optional POS display metadata (preserves exact tray/kg/chicks labels) */
  billNo?: string;
  itemLabel?: string;
  unitQty?: number;
  unitRate?: number;
  unitLabel?: string;
};

export type TransferType = "dispatch" | "shed" | "cash_bank";
export type TransferUnit = "birds" | "trays";

export type TransferRecord = {
  id: string;
  date: string;
  type: TransferType;
  batchId: string;
  toBatchId?: string;
  qty: number;
  unit?: TransferUnit;
  avgWeightKg?: number;
  totalWeightKg?: number;
  destination: string;
  cashDirection?: "cash_to_bank" | "bank_to_cash";
  amount?: number;
  note: string;
};

export type OrderItemKind = "eggs" | "live_birds" | "chicks" | "manure";
export type OrderUnit = "tray" | "piece" | "kg" | "bag";
export type OrderStatus = "pending" | "delivered";

export type FarmOrder = {
  id: string;
  orderDate: string;
  deliveryDate: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  itemKind: OrderItemKind;
  unit: OrderUnit;
  qty: number;
  birdHeadCount?: number;
  batchId?: string;
  rate: number;
  total: number;
  advancePaid: number;
  payMode?: PayMode;
  status: OrderStatus;
  deliveredDate?: string;
  saleId?: string;
  note: string;
};

export type Payment = {
  id: string;
  date: string;
  customerId: string;
  amount: number;
  payMode?: PayMode;
  note: string;
};

export type VaccineDose = {
  id: string;
  batchId: string;
  name: string;
  dueDate: string;
  /** "" while pending */
  doneDate: string;
  note: string;
};

export type CanonicalFarmType =
  "अंडी उत्पादन" | "मांस / पक्षी उत्पादन" | "पिल्ले उत्पादन / हॅचरी" | "मिश्रित कुक्कुटपालन";

export type FarmType = CanonicalFarmType | "मिश्र फार्म" | "अंडी फार्म" | "मांस फार्म";

export const CANONICAL_FARM_TYPES: CanonicalFarmType[] = [
  "अंडी उत्पादन",
  "मांस / पक्षी उत्पादन",
  "पिल्ले उत्पादन / हॅचरी",
  "मिश्रित कुक्कुटपालन",
];

export function normalizeFarmType(ft?: string): CanonicalFarmType {
  if (ft === "अंडी उत्पादन" || ft === "अंडी फार्म") return "अंडी उत्पादन";
  if (ft === "मांस / पक्षी उत्पादन" || ft === "मांस फार्म") return "मांस / पक्षी उत्पादन";
  if (ft === "पिल्ले उत्पादन / हॅचरी") return "पिल्ले उत्पादन / हॅचरी";
  return "मिश्रित कुक्कुटपालन";
}

export type EditHistoryEntry = {
  id: string;
  timestamp: string;
  date: string;
  time: string;
  action: "दुरुस्ती" | "हटवले" | "पूर्ण";
  recordType: string;
  summary: string;
};

export type Settings = {
  farmName: string;
  village: string;
  ownerName: string;
  phone: string;
  upiId: string;
  /** Birds on the farm that belong to no batch */
  looseBirds?: number;
  farmType?: FarmType;
};

export type FarmData = {
  version: 1;
  settings: Settings;
  batches: Batch[];
  daily: DailyEntry[];
  feedPurchases: FeedPurchase[];
  expenses?: Expense[];
  supplierPayments?: SupplierPayment[];
  tasks?: FarmTask[];
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  vaccines: VaccineDose[];
  hatches: Hatch[];
  transfers?: TransferRecord[];
  orders?: FarmOrder[];
};

export type HatchStatus = "incubating" | "completed";

/** One incubator run: eggs set on a date and how many chicks hatched. */
export type Hatch = {
  id: string;
  setDate: string;
  eggsSet: number;
  hatched: number;
  status?: HatchStatus;
  hatchDate?: string;
  chicksAddedToStock?: boolean;
  targetBatchId?: string;
  note: string;
};

export const DEFAULT_SETTINGS: Settings = {
  farmName: "माझा पोल्ट्री फार्म",
  village: "मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा",
  ownerName: "",
  phone: "9185266472",
  upiId: "sheetalsurve0397@okaxis",
};

export function emptyFarmData(): FarmData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    batches: [],
    daily: [],
    feedPurchases: [],
    expenses: [],
    supplierPayments: [],
    tasks: [],
    customers: [],
    sales: [],
    payments: [],
    vaccines: [],
    hatches: [],
    transfers: [],
    orders: [],
  };
}

export const SALE_ITEM_LABELS: Record<SaleItem, string> = {
  eggs: "अंडी",
  birds: "पक्षी",
  manure: "कोंबडी खत",
  other: "इतर",
};

export const SALE_ITEM_UNITS: Record<SaleItem, string> = {
  eggs: "नग",
  birds: "पक्षी",
  manure: "पोती",
  other: "नग",
};

export const SALE_ITEM_LABELS_HI: Record<SaleItem, string> = {
  eggs: "अंडे",
  birds: "पक्षी",
  manure: "मुर्गी खाद",
  other: "अन्य",
};

export const SALE_ITEM_UNITS_HI: Record<SaleItem, string> = {
  eggs: "नग",
  birds: "पक्षी",
  manure: "बोरी",
  other: "नग",
};

export const SALE_ITEM_LABELS_EN: Record<SaleItem, string> = {
  eggs: "Eggs",
  birds: "Birds",
  manure: "Chicken manure",
  other: "Other",
};

export const SALE_ITEM_UNITS_EN: Record<SaleItem, string> = {
  eggs: "pcs",
  birds: "birds",
  manure: "bags",
  other: "pcs",
};

export function saleItemLabel(item: SaleItem, lang: "mr" | "hi" | "en"): string {
  if (lang === "en") return SALE_ITEM_LABELS_EN[item];
  if (lang === "hi") return SALE_ITEM_LABELS_HI[item];
  return SALE_ITEM_LABELS[item];
}

export function saleItemUnit(item: SaleItem, lang: "mr" | "hi" | "en"): string {
  if (lang === "en") return SALE_ITEM_UNITS_EN[item];
  if (lang === "hi") return SALE_ITEM_UNITS_HI[item];
  return SALE_ITEM_UNITS[item];
}
