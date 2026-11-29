"use client";

import { Checkbox, NumberInput, SimpleGrid, Stack, TextInput } from "@mantine/core";
import { DateField } from "@/components/forms/DateField";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { catalogCopy } from "@/features/catalog/copy";
import { offerDayOf, offerStatus } from "@/features/catalog/dates";
import { savePromotionAction } from "@/features/catalog/server/actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";
import type { PromotionView } from "@/server/catalog/catalog.types";

const DEFAULT_PERCENT = 20;

type PromotionCardProps = { productKey: string; promotion?: PromotionView; canEdit: boolean };

export function PromotionCard({ productKey, promotion, canEdit }: PromotionCardProps) {
  const { state, submit } = useAdminAction(savePromotionAction);
  const status = promotion && offerStatus(promotion);

  return (
    <Card>
      <CardHeader
        title={promotion?.name ?? catalogCopy.newOffer}
        actions={status && <Badge tone={status === "on" ? "success" : "neutral"} dot>{catalogCopy.offerStatus[status]}</Badge>}
      />
      <form action={submit}>
        <HiddenFields values={promotion ? { productKey, key: promotion.key } : { productKey }} />
        <CardBody>
          <Stack gap="md">
            {!promotion && (
              <TextInput name="key" label={catalogCopy.offerKey} description={catalogCopy.offerKeyHint} required disabled={!canEdit} error={fieldError(state, "key")} />
            )}
            <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
              <TextInput name="name" label={catalogCopy.offerName} defaultValue={promotion?.name} required disabled={!canEdit} error={fieldError(state, "name")} />
              <NumberInput
                name="percentOff"
                label={catalogCopy.offerPercent}
                suffix="%"
                defaultValue={promotion?.percentOff ?? DEFAULT_PERCENT}
                min={1}
                max={90}
                allowNegative={false}
                allowDecimal={false}
                disabled={!canEdit}
                error={fieldError(state, "percentOff")}
              />
            </SimpleGrid>
            <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
              <DateField name="startsAt" label={catalogCopy.offerStarts} description={catalogCopy.offerStartsHint} placeholder={catalogCopy.offerStartsNow} defaultValue={offerDayOf(promotion?.startsAt ?? null)} disabled={!canEdit} error={fieldError(state, "startsAt")} />
              <DateField name="endsAt" label={catalogCopy.offerEnds} defaultValue={offerDayOf(promotion?.endsAt ?? null)} required disabled={!canEdit} error={fieldError(state, "endsAt")} />
            </SimpleGrid>
            <Checkbox name="active" label={catalogCopy.offerActive} defaultChecked={promotion ? promotion.status === "active" : true} disabled={!canEdit} />
          </Stack>
        </CardBody>
        {canEdit && (
          <CardFooter note={catalogCopy.saveNote}>
            <SubmitButton>{catalogCopy.saveOffer}</SubmitButton>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
