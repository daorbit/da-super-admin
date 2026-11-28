"use client";

import { Box, Button, Checkbox, Group, Rating, Stack, Text } from "@mantine/core";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import classes from "@/components/ui/ui.module.css";
import { moderateReviewsAction } from "@/features/pexlora/server/actions";
import type { PxReview, PxReviewIntent } from "@/features/pexlora/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { formatDateTime } from "@/lib/format";

const STATUS_TONES: Record<PxReview["status"], BadgeTone> = { pending: "warning", published: "success", hidden: "neutral" };
const STATUS_LABELS: Record<PxReview["status"], string> = { pending: "Waiting", published: "Published", hidden: "Hidden" };

function toolLabel(slug: string) {
  return slug.replace(/-/g, " ").replace(/^\w/, (letter) => letter.toUpperCase());
}

export function ReviewsBoard({ reviews, canModerate }: { reviews: PxReview[]; canModerate: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const { submit, pending } = useAdminAction(moderateReviewsAction, { onSuccess: () => setSelected([]) });

  const run = (ids: string[], intent: PxReviewIntent) => {
    const form = new FormData();
    for (const id of ids) form.append("ids", id);
    form.set("intent", intent);
    submit(form);
  };

  const chosen = reviews.filter((review) => selected.includes(review.id));
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  const allChosen = selected.length > 0 && selected.length === reviews.length;

  return (
    <Stack gap={0}>
      {canModerate && (
        <Group justify="space-between" px="md" py="sm" className={classes.cardHeader} wrap="wrap" gap="sm">
          <Checkbox
            label={selected.length ? `${selected.length} selected` : "Select all"}
            checked={allChosen}
            indeterminate={selected.length > 0 && !allChosen}
            onChange={() => setSelected(allChosen ? [] : reviews.map((review) => review.id))}
          />
          <Group gap="xs">
            <Button size="xs" variant="default" leftSection={<Eye size={14} />} disabled={!chosen.some((review) => review.consent) || pending} onClick={() => run(selected, "publish")}>
              Publish
            </Button>
            <Button size="xs" variant="default" leftSection={<EyeOff size={14} />} disabled={!selected.length || pending} onClick={() => run(selected, "hide")}>
              Hide
            </Button>
            <Button size="xs" variant="light" color="red" leftSection={<Trash2 size={14} />} disabled={!chosen.some((review) => review.status === "hidden") || pending} onClick={() => run(selected, "delete")}>
              Delete Hidden
            </Button>
          </Group>
        </Group>
      )}
      <Box className={classes.divided}>
        {reviews.map((review) => (
          <Group key={review.id} align="flex-start" wrap="nowrap" gap="md" px="md" py="md">
            {canModerate && <Checkbox checked={selected.includes(review.id)} onChange={() => toggle(review.id)} aria-label={`Select review by ${review.name || "anonymous"}`} mt={2} />}
            <Stack gap={6} flex={1} miw={0}>
              <Group gap="xs" wrap="wrap">
                <Rating value={review.rating} readOnly size="sm" />
                <Text size="sm" fw={600}>
                  {review.name || "Anonymous"}
                </Text>
                <Text size="xs" c="dimmed">
                  on {toolLabel(review.tool)} · {formatDateTime(review.createdAt)}
                </Text>
              </Group>
              {review.comment ? (
                <Text size="sm" className={classes.preLine}>
                  {review.comment}
                </Text>
              ) : (
                <Text size="sm" c="dimmed">
                  Rating only, no comment.
                </Text>
              )}
              <Group gap={6}>
                <Badge tone={STATUS_TONES[review.status]}>{STATUS_LABELS[review.status]}</Badge>
                {!review.consent && <Badge tone="warning">Didn&apos;t agree to be shown</Badge>}
              </Group>
            </Stack>
            {canModerate && (
              <Group gap="xs" wrap="nowrap">
                {review.status !== "published" && (
                  <Button size="xs" variant="default" disabled={!review.consent || !review.comment || pending} onClick={() => run([review.id], "publish")}>
                    Publish
                  </Button>
                )}
                {review.status !== "hidden" && (
                  <Button size="xs" variant="default" disabled={pending} onClick={() => run([review.id], "hide")}>
                    Hide
                  </Button>
                )}
                {review.status === "hidden" && (
                  <Button size="xs" variant="light" color="red" disabled={pending} onClick={() => run([review.id], "delete")}>
                    Delete
                  </Button>
                )}
              </Group>
            )}
          </Group>
        ))}
      </Box>
    </Stack>
  );
}
