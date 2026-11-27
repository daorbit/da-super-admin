import type { PlatformPayment } from "@da-orbit/platform-connector";
import { Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import classes from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { PAYMENT_STATUS } from "@/features/customers/components/status-tones";
import { formatDateTime } from "@/lib/format";
import { formatMoney } from "@/lib/money";

type PaymentsTableProps = { productKey: string; payments: PlatformPayment[]; showCustomer?: boolean };

export function PaymentsTable({ productKey, payments, showCustomer = true }: PaymentsTableProps) {
  return (
    <Table minWidth={showCustomer ? 900 : 720}>
      <THead>
        <Tr>
          <Th>Date</Th>
          {showCustomer && <Th>Customer</Th>}
          <Th>Item</Th>
          <Th ta="right">Amount</Th>
          <Th>Status</Th>
          <Th>Reference</Th>
        </Tr>
      </THead>
      <TBody>
        {payments.map((payment) => {
          const status = PAYMENT_STATUS[payment.status];
          return (
            <Tr key={payment.id}>
              <Td>
                <Text size="sm" c="dimmed" className="tabular">
                  {formatDateTime(payment.paidAt ?? payment.createdAt)}
                </Text>
              </Td>
              {showCustomer && (
                <Td maw={240}>
                  {payment.userEmail ? (
                    <TextLink href={routes.user(productKey, payment.userId)} size="sm" truncate="end">
                      {payment.userEmail}
                    </TextLink>
                  ) : (
                    <Text size="sm" c="dimmed">
                      {payment.userId}
                    </Text>
                  )}
                </Td>
              )}
              <Td>
                <Text size="sm">{payment.description}</Text>
              </Td>
              <Td ta="right">
                <Text size="sm" fw={600} className="tabular">
                  {formatMoney(payment.amountMinor, payment.currency)}
                </Text>
              </Td>
              <Td>
                <Badge tone={status.tone} dot>
                  {status.label}
                </Badge>
              </Td>
              <Td>
                <Text size="xs" className={classes.mono} c="dimmed">
                  {payment.gatewayPaymentId ?? payment.orderId ?? "—"}
                </Text>
                <Text size="xs" c="dimmed">
                  {payment.gateway}
                  {payment.invoiceNumber ? ` · ${payment.invoiceNumber}` : ""}
                </Text>
              </Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}
