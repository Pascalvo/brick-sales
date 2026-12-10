export const OPEN_ORDER_STATUSES = [
  "PENDING",
  "UPDATED",
  "PROCESSING",
  "READY",
  "PAID",
] as const;

export function isOpenOrderStatus(status: string): boolean {
  return (OPEN_ORDER_STATUSES as readonly string[]).includes(
    status.toUpperCase(),
  );
}

export interface CatalogItemRef {
  no: string;
  name: string;
  type: string;
}

export interface OrderSummary {
  order_id: number;
  date_ordered: string;
  buyer_name: string;
  status: string;
}

export interface OrderItem {
  inventory_id: number;
  item: CatalogItemRef;
  color_id: number;
  color_name: string;
  quantity: number;
  unit_price_final: string;
  currency_code: string;
  remarks?: string;
}

export interface InventoryLot {
  inventory_id: number;
  quantity: number;
}

export interface PickListSource {
  readonly kind: "bricklink" | "sample";
  listOpenOrders(): Promise<OrderSummary[]>;
  listOrderItems(orderId: number): Promise<OrderItem[]>;
  listInventoryLots(): Promise<InventoryLot[]>;
  findItemImageUrl(
    item: CatalogItemRef,
    colorId: number,
  ): Promise<string | null>;
}
