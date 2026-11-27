import type { PlatformUser } from "@da-orbit/platform-connector";
import { connectToDatabase } from "@/server/db/connect";
import { Person } from "@/server/db/models/Person";
import { ProductAccount } from "@/server/db/models/ProductAccount";

export type LinkedAccount = {
  productKey: string;
  externalId: string;
  email: string;
  name: string;
  planName: string;
  planStatus: string;
  lastActiveAt: Date | null;
};

function snapshotOf(user: PlatformUser) {
  return {
    name: user.name,
    planName: user.plan?.name ?? "",
    planStatus: user.plan?.status ?? "",
    status: user.status,
    createdAt: user.createdAt ? new Date(user.createdAt) : null,
    lastActiveAt: user.lastActiveAt ? new Date(user.lastActiveAt) : null,
  };
}

async function personIdsByEmail(users: PlatformUser[]) {
  const verified = users.filter((user) => user.emailVerified && user.email);
  const names = new Map(verified.map((user) => [user.email.toLowerCase(), user.name]));
  if (!names.size) return new Map<string, unknown>();

  await Person.bulkWrite(
    [...names].map(([email, name]) => ({
      updateOne: { filter: { primaryEmail: email }, update: { $setOnInsert: { primaryEmail: email, displayName: name } }, upsert: true },
    })),
    { ordered: false },
  );
  const persons = await Person.find({ primaryEmail: { $in: [...names.keys()] } }).select("primaryEmail").lean();
  return new Map<string, unknown>(persons.map((person) => [person.primaryEmail, person._id]));
}

export async function syncAccounts(productKey: string, users: PlatformUser[]) {
  if (!users.length) return;
  await connectToDatabase();
  const persons = await personIdsByEmail(users);
  const now = new Date();

  await ProductAccount.bulkWrite(
    users.map((user) => ({
      updateOne: {
        filter: { productKey, externalId: user.id },
        update: {
          $set: { email: user.email.toLowerCase(), snapshot: snapshotOf(user), syncedAt: now },
          $setOnInsert: { linkMethod: "auto_email" },
        },
        upsert: true,
      },
    })),
    { ordered: false },
  );

  const linkable = users.filter((user) => user.emailVerified && persons.has(user.email.toLowerCase()));
  if (!linkable.length) return;
  await ProductAccount.bulkWrite(
    linkable.map((user) => ({
      updateOne: {
        filter: { productKey, externalId: user.id, personId: null },
        update: { $set: { personId: persons.get(user.email.toLowerCase()) } },
      },
    })),
    { ordered: false },
  );
}

export async function linkedAccounts(productKey: string, externalId: string): Promise<LinkedAccount[]> {
  await connectToDatabase();
  const account = await ProductAccount.findOne({ productKey, externalId }).select("personId").lean();
  if (!account?.personId) return [];
  const others = await ProductAccount.find({ personId: account.personId, _id: { $ne: account._id } })
    .select("productKey externalId email snapshot")
    .limit(20)
    .lean();
  return others.map((row) => ({
    productKey: row.productKey,
    externalId: row.externalId,
    email: row.email,
    name: row.snapshot?.name ?? "",
    planName: row.snapshot?.planName ?? "",
    planStatus: row.snapshot?.planStatus ?? "",
    lastActiveAt: row.snapshot?.lastActiveAt ?? null,
  }));
}
