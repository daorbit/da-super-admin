"use client";

import { Text } from "@mantine/core";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { routes } from "@/config/site";
import { deleteUserAction } from "@/features/customers/server/user-actions";
import { pexloraCopy } from "@/features/pexlora/copy";
import type { PxUser } from "@/features/pexlora/types";

export function PexloraDeleteCard({ productKey, user }: { productKey: string; user: PxUser }) {
  const router = useRouter();
  const locked = user.owner || user.role === "super_admin";

  return (
    <Card>
      <CardHeader title={pexloraCopy.deleteTitle} description={pexloraCopy.deleteDescription} />
      {locked ? (
        <CardBody>
          <Text size="sm" c="dimmed">
            {pexloraCopy.deleteLocked}
          </Text>
        </CardBody>
      ) : (
        <CardFooter>
          <ConfirmActionButton
            action={deleteUserAction}
            values={{ productKey, userId: user.id, label: user.email }}
            label="Delete Account"
            icon={<Trash2 size={14} />}
            title="Delete this account?"
            description={pexloraCopy.deleteDescription}
            confirmLabel="Delete Account"
            confirmText={user.email}
            onSuccess={() => router.push(routes.users)}
            variant="light"
            danger
          />
        </CardFooter>
      )}
    </Card>
  );
}
