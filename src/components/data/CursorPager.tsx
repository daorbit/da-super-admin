import { Group } from "@mantine/core";
import { ChevronRight, ChevronsLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function CursorPager({ firstHref, nextHref, onFirstPage }: { firstHref: string; nextHref: string | null; onFirstPage: boolean }) {
  if (onFirstPage && !nextHref) return null;
  return (
    <Group justify="space-between">
      {onFirstPage ? (
        <span />
      ) : (
        <ButtonLink href={firstHref} variant="subtle" color="gray" leftSection={<ChevronsLeft size={16} />}>
          Back to Start
        </ButtonLink>
      )}
      {nextHref && (
        <ButtonLink href={nextHref} variant="default" rightSection={<ChevronRight size={16} />}>
          Next Page
        </ButtonLink>
      )}
    </Group>
  );
}
