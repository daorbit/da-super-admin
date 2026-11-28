import { Stack } from "@mantine/core";
import { ChoiceForm } from "@/components/forms/ChoiceForm";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { changeUserAudienceAction, changeUserRoleAction } from "@/features/customers/server/user-actions";

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

const AUDIENCE_OPTIONS = [
  { value: "external", label: "External" },
  { value: "internal", label: "Internal" },
];

type QuantalogAccessCardProps = { productKey: string; user: { id: string; email: string; role: string; audience?: string }; canEdit: boolean };

export function QuantalogAccessCard({ productKey, user, canEdit }: QuantalogAccessCardProps) {
  const values = { productKey, userId: user.id, label: user.email };
  const superAdmin = user.role === "super_admin";
  const lockedNote = canEdit ? undefined : "You can't change access for this product.";

  return (
    <Card>
      <CardHeader title="Access" description="Admins can open Quantalog's own admin area. Internal accounts belong to your team." />
      <CardBody>
        <Stack gap="lg">
          <ChoiceForm
            action={changeUserRoleAction}
            values={values}
            name="role"
            label="Role"
            options={ROLE_OPTIONS}
            defaultValue={user.role === "admin" ? "admin" : "user"}
            submitLabel="Save Role"
            lockedNote={superAdmin ? "Super admin can only be changed inside Quantalog." : lockedNote}
          />
          <ChoiceForm
            action={changeUserAudienceAction}
            values={values}
            name="audience"
            label="Account type"
            options={AUDIENCE_OPTIONS}
            defaultValue={user.audience === "internal" ? "internal" : "external"}
            submitLabel="Save Type"
            lockedNote={lockedNote}
          />
        </Stack>
      </CardBody>
    </Card>
  );
}
