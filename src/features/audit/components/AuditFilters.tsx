import { Group, NativeSelect } from "@mantine/core";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { routes } from "@/config/site";
import { AUDIT_ACTIONS } from "@/server/audit/actions";

type AuditFiltersProps = {
  values: { action?: string; outcome?: string; product?: string };
  products: { key: string; name: string }[];
};

export function AuditFilters({ values, products }: AuditFiltersProps) {
  const active = Boolean(values.action || values.outcome || values.product);
  return (
    <form method="get">
      <Group gap="xs" align="flex-end">
        <NativeSelect
          name="action"
          aria-label="Action"
          defaultValue={values.action ?? ""}
          w={240}
          data={[{ value: "", label: "All actions" }, ...Object.entries(AUDIT_ACTIONS).map(([value, label]) => ({ value, label }))]}
        />
        <NativeSelect
          name="product"
          aria-label="Product"
          defaultValue={values.product ?? ""}
          w={180}
          data={[{ value: "", label: "All products" }, ...products.map((product) => ({ value: product.key, label: product.name }))]}
        />
        <NativeSelect
          name="outcome"
          aria-label="Result"
          defaultValue={values.outcome ?? ""}
          w={150}
          data={[
            { value: "", label: "Any result" },
            { value: "ok", label: "Done" },
            { value: "denied", label: "Refused" },
            { value: "failed", label: "Failed" },
          ]}
        />
        <SubmitButton variant="default">Filter</SubmitButton>
        {active && (
          <ButtonLink href={routes.audit} variant="subtle" color="gray">
            Clear
          </ButtonLink>
        )}
      </Group>
    </form>
  );
}
