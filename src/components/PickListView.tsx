import {
  Alert,
  Badge,
  Group,
  Image,
  Paper,
  Stack,
  Table,
  TableScrollContainer,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
  Text,
  Title,
} from "@mantine/core";

import type { LineMarker } from "@/picking/markLines";
import type { PickLine, PickList, PickOrder } from "@/picking/loadPickList";

const DISPLAY_LOCALE = "en-US";
const BRICKLINK_PRICE_DECIMALS = 4;

const COLUMN_WIDTHS = {
  color: 150,
  quantity: 90,
  unitPrice: 100,
  remarks: 120,
  lot: 190,
};
const TABLE_MIN_WIDTH = 900;

export function PickListView({ pickList }: { pickList: PickList }) {
  return (
    <Stack gap="lg">
      {pickList.source === "sample" && (
        <Alert color="blue" title="Sample data">
          These orders come from the sample data in the fixtures folder. Add
          your BrickLink credentials to .env.local to see your own orders.
        </Alert>
      )}
      {pickList.orders.length === 0 ? (
        <Text>No orders to pick.</Text>
      ) : (
        pickList.orders.map((order) => (
          <OrderCard key={order.summary.order_id} order={order} />
        ))
      )}
    </Stack>
  );
}

function OrderCard({ order }: { order: PickOrder }) {
  const { order_id, buyer_name, date_ordered, status } = order.summary;
  const headingId = `order-${order_id}`;

  return (
    <Paper component="section" withBorder p="md" aria-labelledby={headingId}>
      <Group justify="space-between" align="flex-start" mb="sm">
        <div>
          <Title order={2} size="h3" id={headingId}>
            Order {order_id}
          </Title>
          <Text size="sm" c="dimmed">
            {buyer_name}, ordered {formatDate(date_ordered)}
          </Text>
        </div>
        <Badge variant="light">{formatStatus(status)}</Badge>
      </Group>
      <TableScrollContainer type="native" minWidth={TABLE_MIN_WIDTH}>
        <Table layout="fixed" verticalSpacing="sm">
          <TableThead>
            <TableTr>
              <TableTh>Part</TableTh>
              <TableTh w={COLUMN_WIDTHS.color}>Color</TableTh>
              <TableTh w={COLUMN_WIDTHS.quantity}>Quantity</TableTh>
              <TableTh w={COLUMN_WIDTHS.unitPrice}>Unit price</TableTh>
              <TableTh w={COLUMN_WIDTHS.remarks}>Remarks</TableTh>
              <TableTh w={COLUMN_WIDTHS.lot}>Lot</TableTh>
            </TableTr>
          </TableThead>
          <TableTbody>
            {order.lines.map((line, index) => (
              <LineRow key={`${line.item.inventory_id}-${index}`} line={line} />
            ))}
          </TableTbody>
        </Table>
      </TableScrollContainer>
    </Paper>
  );
}

function LineRow({ line }: { line: PickLine }) {
  const { item, color_name, quantity, unit_price_final, currency_code } =
    line.item;

  return (
    <TableTr>
      <TableTd>
        <Group gap="sm" wrap="nowrap">
          {line.imageUrl && (
            <Image
              src={line.imageUrl}
              alt={`${item.name} in ${color_name}`}
              w={48}
              h={48}
              fit="contain"
            />
          )}
          <div>
            <Text size="sm">{item.name}</Text>
            <Text size="xs" c="dimmed">
              {item.no}
            </Text>
          </div>
        </Group>
      </TableTd>
      <TableTd>{color_name}</TableTd>
      <TableTd>{quantity}</TableTd>
      <TableTd>{formatPrice(unit_price_final, currency_code)}</TableTd>
      <TableTd>{line.item.remarks}</TableTd>
      <TableTd>
        <MarkerView marker={line.marker} />
      </TableTd>
    </TableTr>
  );
}

function MarkerView({ marker }: { marker: LineMarker }) {
  switch (marker.kind) {
    case "takeWholeLot":
      return <LotBadge color="green">Take the whole lot</LotBadge>;
    case "splitWholeLot":
      return (
        <Stack gap={4} align="flex-start">
          <LotBadge color="orange">Whole lot, split</LotBadge>
          <Text size="xs">{describeSplit(marker.orderIds)}</Text>
        </Stack>
      );
    case "count":
      return null;
  }
}

function LotBadge({ color, children }: { color: string; children: string }) {
  return (
    <Badge color={color} miw="max-content">
      {children}
    </Badge>
  );
}

function describeSplit(orderIds: number[]): string {
  if (orderIds.length === 1) {
    return "Split across lines in this order";
  }
  const orderList = new Intl.ListFormat(DISPLAY_LOCALE, {
    type: "conjunction",
  }).format(orderIds.map(String));
  return `Split between orders ${orderList}`;
}

function formatPrice(amount: string, currencyCode: string): string {
  return new Intl.NumberFormat(DISPLAY_LOCALE, {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: BRICKLINK_PRICE_DECIMALS,
  }).format(Number(amount));
}

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));
}

function formatStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}
