import { Unplug } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { routes } from "@/config/site";

export function ConnectorNotice({ productName, productKey, message }: { productName: string; productKey: string; message: string }) {
  return (
    <EmptyState
      icon={Unplug}
      title={`${productName} is unavailable`}
      description={message}
      action={
        <ButtonLink href={routes.product(productKey)} variant="default" size="xs">
          Open Product Settings
        </ButtonLink>
      }
    />
  );
}
