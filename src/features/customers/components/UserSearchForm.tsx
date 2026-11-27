import { Group, TextInput } from "@mantine/core";
import { Search } from "lucide-react";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function UserSearchForm({ query }: { query?: string }) {
  return (
    <form method="get" role="search">
      <Group gap="xs" maw={560} wrap="nowrap">
        <TextInput
          name="q"
          defaultValue={query}
          placeholder="Search by name, email or user ID"
          aria-label="Search users"
          leftSection={<Search size={16} />}
          flex={1}
        />
        <SubmitButton variant="default">Search</SubmitButton>
      </Group>
    </form>
  );
}
