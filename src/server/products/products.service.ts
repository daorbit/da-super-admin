import type { Types } from "mongoose";
import { PRODUCT_SEEDS, type ProductCapability, type ProductKind, type ProductStatus } from "@/config/products";
import { connectToDatabase } from "@/server/db/connect";
import { Product } from "@/server/db/models/Product";

export type ProductView = {
  id: string;
  key: string;
  name: string;
  description: string;
  kind: ProductKind;
  hostProductKey: string;
  baseUrl: string;
  healthPath: string;
  status: ProductStatus;
  plannedCapabilities: ProductCapability[];
  capabilities: ProductCapability[];
  connectorVersion: string;
  connected: boolean;
  lastHealth: { ok: boolean | null; latencyMs: number | null; at: Date | null; error: string };
  updatedAt: Date;
};

type ProductRow = Omit<ProductView, "id" | "connected" | "lastHealth"> & {
  _id: Types.ObjectId;
  lastHealth?: Partial<ProductView["lastHealth"]>;
};

function toView(row: ProductRow): ProductView {
  return {
    id: String(row._id),
    key: row.key,
    name: row.name,
    description: row.description ?? "",
    kind: row.kind,
    hostProductKey: row.hostProductKey ?? "",
    baseUrl: row.baseUrl ?? "",
    healthPath: row.healthPath ?? "",
    status: row.status,
    plannedCapabilities: row.plannedCapabilities ?? [],
    capabilities: row.capabilities ?? [],
    connectorVersion: row.connectorVersion ?? "",
    connected: Boolean(row.connectorVersion),
    lastHealth: {
      ok: row.lastHealth?.ok ?? null,
      latencyMs: row.lastHealth?.latencyMs ?? null,
      at: row.lastHealth?.at ?? null,
      error: row.lastHealth?.error ?? "",
    },
    updatedAt: row.updatedAt,
  };
}

export async function seedProducts() {
  await connectToDatabase();
  await Product.deleteMany({ key: { $nin: PRODUCT_SEEDS.map((seed) => seed.key) } });
  await Promise.all(
    PRODUCT_SEEDS.map((seed) =>
      Product.updateOne(
        { key: seed.key },
        {
          $set: {
            name: seed.name,
            description: seed.description,
            kind: seed.kind,
            hostProductKey: seed.hostProductKey ?? "",
            plannedCapabilities: seed.plannedCapabilities,
            sortOrder: seed.sortOrder,
          },
          $setOnInsert: { baseUrl: seed.baseUrl, status: "active" },
        },
        { upsert: true },
      ),
    ),
  );
  await Promise.all(
    PRODUCT_SEEDS.filter((seed) => seed.baseUrl).map((seed) =>
      Product.updateOne({ key: seed.key, baseUrl: { $in: ["", null] } }, { $set: { baseUrl: seed.baseUrl } }),
    ),
  );
}

export async function listProducts(): Promise<ProductView[]> {
  await connectToDatabase();
  const rows = await Product.find().sort({ sortOrder: 1, name: 1 }).lean<ProductRow[]>();
  return rows.map(toView);
}

export async function getProduct(key: string): Promise<ProductView | null> {
  await connectToDatabase();
  const row = await Product.findOne({ key }).lean<ProductRow>();
  return row ? toView(row) : null;
}

export async function productKeys(): Promise<string[]> {
  await connectToDatabase();
  const rows = await Product.find().select("key").lean();
  return rows.map((row) => row.key);
}

export async function updateProductSettings(key: string, input: { description: string; baseUrl: string; healthPath: string }) {
  await connectToDatabase();
  await Product.updateOne({ key }, { $set: input });
}

export async function recordConnection(
  key: string,
  input: {
    connectorVersion?: string;
    capabilities?: ProductCapability[];
    health: { ok: boolean; latencyMs: number | null; error: string };
  },
) {
  await connectToDatabase();
  await Product.updateOne(
    { key },
    {
      $set: {
        ...(input.connectorVersion !== undefined && { connectorVersion: input.connectorVersion }),
        ...(input.capabilities && { capabilities: input.capabilities }),
        lastHealth: { ...input.health, at: new Date() },
      },
    },
  );
}

export async function setProductStatus(key: string, status: ProductStatus) {
  await connectToDatabase();
  await Product.updateOne({ key }, { $set: { status } });
}
