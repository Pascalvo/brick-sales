import { BrickLinkApiError, Client, Inventory, ItemImage } from "bricklink-api";

import type { BrickLinkCredentials } from "./credentials";
import { decodeHtmlEntities } from "./decodeHtmlEntities";
import { toHttpsUrl } from "./toHttpsUrl";
import {
  isOpenOrderStatus,
  type CatalogItemRef,
  type InventoryLot,
  type OrderItem,
  type OrderSummary,
  type PickListSource,
} from "./types";

type ApiRequest = Parameters<Client["send"]>[0];

// bricklink-api has no order calls and doesn't export its request class, so
// order calls build an object with the same fields as that class.
function getRequest(uri: string, query: Record<string, string>): ApiRequest {
  const queryString = Object.entries(query)
    .map(([name, value]) => `${name}=${value}`)
    .join("&");
  return {
    method: "get",
    uri,
    params: {
      toQueryString: () => (queryString ? `?${queryString}` : ""),
      toObject: () => query,
    },
    callback: null,
    resource: null,
  };
}

const HTTP_NOT_FOUND = 404;

function decodeText(line: OrderItem): OrderItem {
  return {
    ...line,
    item: { ...line.item, name: decodeHtmlEntities(line.item.name) },
    remarks: line.remarks && decodeHtmlEntities(line.remarks),
  };
}

export function createBrickLinkSource(
  credentials: BrickLinkCredentials,
): PickListSource {
  const client = new Client({
    consumer_key: credentials.consumerKey,
    consumer_secret: credentials.consumerSecret,
    token: credentials.token,
    token_secret: credentials.tokenSecret,
  });

  return {
    kind: "bricklink",

    async listOpenOrders() {
      const orders: OrderSummary[] = await client.send(
        getRequest("/orders", { direction: "in" }),
      );
      return orders.filter((order) => isOpenOrderStatus(order.status));
    },

    async listOrderItems(orderId) {
      const batches: OrderItem[][] = await client.send(
        getRequest(`/orders/${orderId}/items`, {}),
      );
      return batches.flat().map(decodeText);
    },

    async listInventoryLots() {
      const lots: Inventory[] = await client.send(Inventory.all());
      return lots.map((lot): InventoryLot => ({
        inventory_id: lot.inventory_id,
        quantity: lot.quantity ?? 0,
      }));
    },

    async findItemImageUrl(item: CatalogItemRef, colorId: number) {
      try {
        const image: ItemImage = await client.send(
          ItemImage.get(item.type, item.no, colorId),
        );
        return image.thumbnail_url ? toHttpsUrl(image.thumbnail_url) : null;
      } catch (error) {
        if (
          error instanceof BrickLinkApiError &&
          error.meta.code === HTTP_NOT_FOUND
        ) {
          return null;
        }
        throw error;
      }
    },
  };
}
