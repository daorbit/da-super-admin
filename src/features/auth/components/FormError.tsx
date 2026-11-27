import { Alert } from "@mantine/core";
import { CircleAlert } from "lucide-react";

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Alert color="red" variant="light" icon={<CircleAlert size={16} />} p="sm">
      {message}
    </Alert>
  );
}
