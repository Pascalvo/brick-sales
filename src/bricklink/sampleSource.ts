import inventoriesResponse from "../../fixtures/inventories.json";
import itemImageResponses from "../../fixtures/item-images.json";
import itemsOf1999 from "../../fixtures/order-items/1999.json";
import itemsOf2001 from "../../fixtures/order-items/2001.json";
import itemsOf2002 from "../../fixtures/order-items/2002.json";
import itemsOf2003 from "../../fixtures/order-items/2003.json";
import ordersResponse from "../../fixtures/orders.json";
import { toHttpsUrl } from "./toHttpsUrl";
import {
  isOpenOrderStatus,
  type InventoryLot,
  type OrderItem,
  type OrderSummary,
  type PickListSource,
} from "./types";

interface ApiResponse<T> {
  data: T;
}

interface ItemImageData {
  type: string;
  no: string;
  color_id: number;
  thumbnail_url: string;
}

const orders: ApiResponse<OrderSummary[]> = ordersResponse;
const inventories: ApiResponse<InventoryLot[]> = inventoriesResponse;
const itemImages: ApiResponse<ItemImageData>[] = itemImageResponses;
const itemsByOrderId: Record<number, ApiResponse<OrderItem[][]>> = {
  1999: itemsOf1999,
  2001: itemsOf2001,
  2002: itemsOf2002,
  2003: itemsOf2003,
};

export function createSampleSource(): PickListSource {
  return {
    kind: "sample",

    async listOpenOrders() {
      return orders.data.filter((order) => isOpenOrderStatus(order.status));
    },

    async listOrderItems(orderId) {
      return itemsByOrderId[orderId]?.data.flat() ?? [];
    },

    async listInventoryLots() {
      return inventories.data;
    },

    async findItemImageUrl(item, colorId) {
      const image = itemImages.find(
        ({ data }) =>
          data.type === item.type &&
          data.no === item.no &&
          data.color_id === colorId,
      );
      return image ? toHttpsUrl(image.data.thumbnail_url) : null;
    },
  };
}
