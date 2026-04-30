/**
 * Data access via MySQL only (`DATABASE_URL`). Run `npm run db` and `npm run seed` first.
 */
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";

export type UserRole = "BUYER" | "ADMIN";
export type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "EN_ROUTE" | "DELIVERED" | "CANCELLED";
export type DeliveryMethod = "PICKUP" | "DELIVERY";

export type ProductRecord = {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: string;
  imageUrl: string;
  price: number;
  stock: number;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type UserRecord = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type FavoriteRecord = {
  id: number;
  userId: number;
  productId: number;
  createdAt: Date;
};

export type OrderItemRecord = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderRecord = {
  id: number;
  customer: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  country: string;
  deliveryMethod: DeliveryMethod;
  deliveryFee: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  paymentReference?: string;
  paidAt: Date | null;
  userId?: number;
  createdAt: Date;
  updatedAt: Date;
};

export type TestimonialRecord = {
  id: number;
  name: string;
  location: string;
  rating: number;
  feedback: string;
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type HomeHeroMediaItem = {
  src: string;
  alt: string;
};

const clone = <T>(value: T): T => structuredClone(value);

function toDate(v: unknown): Date {
  if (v instanceof Date) return v;
  if (typeof v === "string" || typeof v === "number") return new Date(v);
  return new Date();
}

function mapProductRow(row: RowDataPacket): ProductRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description),
    category: String(row.category),
    imageUrl: String(row.imageUrl),
    price: Number(row.price),
    stock: Number(row.stock),
    featured: Boolean(row.featured),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

function mapUserRow(row: RowDataPacket): UserRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.passwordHash),
    role: row.role === "ADMIN" ? "ADMIN" : "BUYER",
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

function mapOrderRow(row: RowDataPacket): OrderRecord {
  return {
    id: Number(row.id),
    customer: String(row.customer),
    email: String(row.email),
    phone: row.phone != null ? String(row.phone) : undefined,
    address: String(row.address),
    city: String(row.city),
    country: String(row.country),
    deliveryMethod: row.deliveryMethod === "PICKUP" ? "PICKUP" : "DELIVERY",
    deliveryFee: Number(row.deliveryFee),
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    status: String(row.status) as OrderStatus,
    paymentReference: row.paymentReference != null ? String(row.paymentReference) : undefined,
    paidAt: row.paidAt != null ? toDate(row.paidAt) : null,
    userId: row.userId != null ? Number(row.userId) : undefined,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

function mapTestimonialRow(row: RowDataPacket): TestimonialRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    location: String(row.location),
    rating: Number(row.rating),
    feedback: String(row.feedback),
    approved: Boolean(row.approved),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

/* ---------- Users ---------- */

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM `User` WHERE LOWER(email) = LOWER(?) LIMIT 1",
    [email.trim()],
  );
  return rows[0] ? clone(mapUserRow(rows[0])) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<UserRecord> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    "INSERT INTO `User` (`name`, `email`, `passwordHash`, `role`) VALUES (?, ?, ?, ?)",
    [input.name.trim(), input.email.trim(), input.passwordHash, input.role ?? "BUYER"],
  );
  const id = result.insertId;
  const user = await findUserById(id);
  if (!user) throw new Error("Failed to load user after insert.");
  return user;
}

export async function updateUserPasswordById(id: number, passwordHash: string): Promise<boolean> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    "UPDATE `User` SET `passwordHash` = ?, `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `id` = ?",
    [passwordHash, id],
  );
  return result.affectedRows > 0;
}

export async function listUsers(): Promise<UserRecord[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `User` ORDER BY `createdAt` DESC");
  return clone(rows.map(mapUserRow));
}

export async function findUserById(id: number): Promise<UserRecord | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `User` WHERE `id` = ? LIMIT 1", [id]);
  return rows[0] ? clone(mapUserRow(rows[0])) : null;
}

export async function updateUserById(
  id: number,
  input: { name?: string; email?: string; role?: UserRole; passwordHash?: string },
): Promise<UserRecord | null> {
  const pool = getPool();
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (typeof input.name === "string") {
    sets.push("`name` = ?");
    vals.push(input.name.trim());
  }
  if (typeof input.email === "string") {
    sets.push("`email` = ?");
    vals.push(input.email.trim());
  }
  if (input.role) {
    sets.push("`role` = ?");
    vals.push(input.role);
  }
  if (typeof input.passwordHash === "string") {
    sets.push("`passwordHash` = ?");
    vals.push(input.passwordHash);
  }
  if (sets.length === 0) return findUserById(id);
  sets.push("`updatedAt` = CURRENT_TIMESTAMP(3)");
  vals.push(id);
  await pool.query(`UPDATE \`User\` SET ${sets.join(", ")} WHERE \`id\` = ?`, vals);
  return findUserById(id);
}

export async function deleteUserById(id: number): Promise<boolean> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>("DELETE FROM `User` WHERE `id` = ?", [id]);
  return result.affectedRows > 0;
}

/* ---------- Products ---------- */

export async function queryProducts(filters?: { search?: string; category?: string }): Promise<ProductRecord[]> {
  const pool = getPool();
  const search = filters?.search?.trim().toLowerCase();
  const category = filters?.category?.trim();
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (search) {
    clauses.push("(LOWER(`name`) LIKE ? OR LOWER(`description`) LIKE ?)");
    const q = `%${search}%`;
    params.push(q, q);
  }
  if (category && category !== "All") {
    clauses.push("`category` = ?");
    params.push(category);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM \`Product\` ${where} ORDER BY \`featured\` DESC, \`createdAt\` DESC`,
    params,
  );
  return clone(rows.map(mapProductRow));
}

export async function findProductBySlug(slug: string): Promise<ProductRecord | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `Product` WHERE `slug` = ? LIMIT 1", [slug]);
  return rows[0] ? clone(mapProductRow(rows[0])) : null;
}

async function getProductById(id: number): Promise<ProductRecord | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `Product` WHERE `id` = ? LIMIT 1", [id]);
  return rows[0] ? clone(mapProductRow(rows[0])) : null;
}

export async function listNewArrivals(limit = 5): Promise<ProductRecord[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM `Product` ORDER BY `createdAt` DESC LIMIT ?",
    [limit],
  );
  return clone(rows.map(mapProductRow));
}

export async function listTopSellingProducts(
  limit = 5,
): Promise<Array<{ product: ProductRecord; unitsSold: number }>> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.*, COALESCE(t.unitsSold, 0) AS unitsSold
     FROM \`Product\` p
     LEFT JOIN (
       SELECT \`productId\`, SUM(\`quantity\`) AS unitsSold FROM \`OrderItem\` GROUP BY \`productId\`
     ) t ON t.\`productId\` = p.\`id\`
     ORDER BY unitsSold DESC, p.\`featured\` DESC, p.\`createdAt\` DESC
     LIMIT ?`,
    [limit],
  );
  return clone(
    rows.map((row) => ({
      product: mapProductRow(row),
      unitsSold: Number(row.unitsSold),
    })),
  );
}

export async function listAdminProducts(input: { search: string; page: number; pageSize: number }) {
  const pool = getPool();
  const query = input.search.trim().toLowerCase();
  let where = "";
  const params: unknown[] = [];
  if (query) {
    where = "WHERE LOWER(`name`) LIKE ? OR LOWER(`category`) LIKE ? OR LOWER(`slug`) LIKE ?";
    const q = `%${query}%`;
    params.push(q, q, q);
  }
  const [countRows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS c FROM \`Product\` ${where}`,
    params,
  );
  const total = Number(countRows[0]?.c ?? 0);
  const start = (input.page - 1) * input.pageSize;
  params.push(input.pageSize, start);
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM \`Product\` ${where} ORDER BY \`createdAt\` DESC LIMIT ? OFFSET ?`,
    params,
  );
  return { total, products: clone(rows.map(mapProductRow)) };
}

export async function createProduct(input: Omit<ProductRecord, "id" | "createdAt" | "updatedAt">): Promise<ProductRecord> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO \`Product\` (\`name\`, \`slug\`, \`description\`, \`category\`, \`imageUrl\`, \`price\`, \`stock\`, \`featured\`)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name,
      input.slug,
      input.description,
      input.category,
      input.imageUrl,
      input.price,
      input.stock,
      input.featured ? 1 : 0,
    ],
  );
  const product = await getProductById(result.insertId);
  if (!product) throw new Error("Failed to load product after insert.");
  return product;
}

export async function updateProduct(
  id: number,
  input: Omit<ProductRecord, "id" | "createdAt" | "updatedAt">,
): Promise<ProductRecord | null> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE \`Product\` SET \`name\`=?, \`slug\`=?, \`description\`=?, \`category\`=?, \`imageUrl\`=?, \`price\`=?, \`stock\`=?, \`featured\`=?, \`updatedAt\`=CURRENT_TIMESTAMP(3) WHERE \`id\`=?`,
    [
      input.name,
      input.slug,
      input.description,
      input.category,
      input.imageUrl,
      input.price,
      input.stock,
      input.featured ? 1 : 0,
      id,
    ],
  );
  if (result.affectedRows === 0) return null;
  return getProductById(id);
}

export async function deleteProduct(id: number): Promise<boolean> {
  const pool = getPool();
  try {
    const [result] = await pool.execute<ResultSetHeader>("DELETE FROM `Product` WHERE `id` = ?", [id]);
    return result.affectedRows > 0;
  } catch {
    return false;
  }
}

/* ---------- Testimonials ---------- */

export async function listApprovedTestimonials(limit = 6): Promise<TestimonialRecord[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM `Testimonial` WHERE `approved` = 1 ORDER BY `createdAt` DESC LIMIT ?",
    [limit],
  );
  return clone(rows.map(mapTestimonialRow));
}

export async function listAllTestimonials(): Promise<TestimonialRecord[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `Testimonial` ORDER BY `createdAt` DESC");
  return clone(rows.map(mapTestimonialRow));
}

export async function updateTestimonialApproval(id: number, approved: boolean): Promise<TestimonialRecord | null> {
  const pool = getPool();
  await pool.execute(
    "UPDATE `Testimonial` SET `approved` = ?, `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `id` = ?",
    [approved ? 1 : 0, id],
  );
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `Testimonial` WHERE `id` = ? LIMIT 1", [id]);
  return rows[0] ? clone(mapTestimonialRow(rows[0])) : null;
}

export async function getTestimonialSummary() {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT AVG(`rating`) AS avgR, COUNT(*) AS cnt FROM `Testimonial` WHERE `approved` = 1",
  );
  const totalReviews = Number(rows[0]?.cnt ?? 0);
  const averageRating =
    totalReviews === 0 ? 0 : Number(Number(rows[0]?.avgR ?? 0).toFixed(1));
  return { averageRating, totalReviews };
}

/* ---------- Favorites ---------- */

export async function listFavoriteProductIds(userId: number): Promise<number[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT `productId` FROM `Favorite` WHERE `userId` = ? ORDER BY `createdAt` DESC",
    [userId],
  );
  return rows.map((r) => Number(r.productId));
}

export async function addFavorite(userId: number, productId: number): Promise<void> {
  const pool = getPool();
  await pool.execute(
    "INSERT IGNORE INTO `Favorite` (`userId`, `productId`) VALUES (?, ?)",
    [userId, productId],
  );
}

export async function removeFavorite(userId: number, productId: number): Promise<void> {
  const pool = getPool();
  await pool.execute("DELETE FROM `Favorite` WHERE `userId` = ? AND `productId` = ?", [userId, productId]);
}

/* ---------- Orders ---------- */

export async function createOrder(input: {
  customer: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  country: string;
  deliveryMethod: DeliveryMethod;
  userId: number;
  items: Array<{ productId: number; quantity: number }>;
}): Promise<{ order: OrderRecord; orderItems: OrderItemRecord[] }> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const chosen: Array<{ product: ProductRecord; quantity: number }> = [];
    for (const item of input.items) {
      const [prows] = await conn.query<RowDataPacket[]>(
        "SELECT * FROM `Product` WHERE `id` = ? FOR UPDATE",
        [item.productId],
      );
      if (!prows[0]) {
        throw new Error("One or more products were not found.");
      }
      const product = mapProductRow(prows[0]);
      if (item.quantity > product.stock) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
      chosen.push({ product, quantity: item.quantity });
    }

    for (const { product, quantity } of chosen) {
      const [ur] = await conn.execute<ResultSetHeader>(
        "UPDATE `Product` SET `stock` = `stock` - ?, `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `id` = ? AND `stock` >= ?",
        [quantity, product.id, quantity],
      );
      if (ur.affectedRows === 0) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
    }

    const normalizedItems = chosen.map(({ product, quantity }) => {
      const unitPrice = product.price;
      return {
        productId: product.id,
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
      };
    });

    const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = input.deliveryMethod === "DELIVERY" ? 2500 : 0;
    const total = subtotal + deliveryFee;

    const [orderIns] = await conn.execute<ResultSetHeader>(
      `INSERT INTO \`Order\` (\`customer\`, \`email\`, \`phone\`, \`address\`, \`city\`, \`country\`, \`deliveryMethod\`, \`deliveryFee\`, \`subtotal\`, \`total\`, \`status\`, \`paidAt\`, \`userId\`)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', NULL, ?)`,
      [
        input.customer,
        input.email,
        input.phone ?? null,
        input.address,
        input.city,
        input.country,
        input.deliveryMethod,
        deliveryFee,
        subtotal,
        total,
        input.userId,
      ],
    );
    const orderId = orderIns.insertId;

    const createdItems: OrderItemRecord[] = [];
    for (const item of normalizedItems) {
      const [ins] = await conn.execute<ResultSetHeader>(
        `INSERT INTO \`OrderItem\` (\`quantity\`, \`unitPrice\`, \`lineTotal\`, \`productId\`, \`orderId\`) VALUES (?, ?, ?, ?, ?)`,
        [item.quantity, item.unitPrice, item.lineTotal, item.productId, orderId],
      );
      createdItems.push({
        id: ins.insertId,
        orderId,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      });
    }

    await conn.commit();

    const [orows] = await pool.query<RowDataPacket[]>("SELECT * FROM `Order` WHERE `id` = ? LIMIT 1", [orderId]);
    const order = mapOrderRow(orows[0]);
    return { order: clone(order), orderItems: clone(createdItems) };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function getOrderById(orderId: number): Promise<OrderRecord | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM `Order` WHERE `id` = ? LIMIT 1", [orderId]);
  return rows[0] ? clone(mapOrderRow(rows[0])) : null;
}

export async function listOrdersByUser(userId: number) {
  const pool = getPool();
  const uid = Number(userId);
  const [orderRows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM `Order` WHERE `userId` = ? ORDER BY `createdAt` DESC",
    [uid],
  );
  const out: Array<OrderRecord & { orderItems: Array<OrderItemRecord & { product: { id: number; name: string; imageUrl: string } | null }> }> = [];
  for (const orow of orderRows) {
    const order = mapOrderRow(orow);
    const [itemRows] = await pool.query<RowDataPacket[]>(
      `SELECT oi.*, p.\`name\` AS productName, p.\`imageUrl\` AS productImageUrl
       FROM \`OrderItem\` oi
       LEFT JOIN \`Product\` p ON p.\`id\` = oi.\`productId\`
       WHERE oi.\`orderId\` = ?`,
      [order.id],
    );
    const orderItems = itemRows.map((row) => ({
      id: Number(row.id),
      orderId: Number(row.orderId),
      productId: Number(row.productId),
      quantity: Number(row.quantity),
      unitPrice: Number(row.unitPrice),
      lineTotal: Number(row.lineTotal),
      product:
        row.productName != null
          ? {
              id: Number(row.productId),
              name: String(row.productName),
              imageUrl: String(row.productImageUrl ?? ""),
            }
          : null,
    }));
    out.push({ ...clone(order), orderItems: clone(orderItems) });
  }
  return out;
}

export async function listOrdersForAdmin() {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT `id`, `status`, `customer`, `email`, `total`, `createdAt` FROM `Order` ORDER BY `createdAt` DESC",
  );
  return clone(
    rows.map((row) => ({
      id: Number(row.id),
      status: String(row.status),
      customer: String(row.customer),
      email: String(row.email),
      total: Number(row.total),
      createdAt: toDate(row.createdAt),
    })),
  );
}

export async function updateOrderStatus(orderId: number, status: OrderStatus): Promise<OrderRecord | null> {
  const pool = getPool();
  await pool.execute(
    "UPDATE `Order` SET `status` = ?, `paidAt` = IF(? = 'PAID', CURRENT_TIMESTAMP(3), NULL), `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `id` = ?",
    [status, status, orderId],
  );
  return getOrderById(orderId);
}

export async function markOrderPaid(orderId: number, reference?: string): Promise<OrderRecord | null> {
  const pool = getPool();
  if (reference) {
    await pool.execute(
      "UPDATE `Order` SET `status` = 'PAID', `paidAt` = CURRENT_TIMESTAMP(3), `paymentReference` = ?, `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `id` = ?",
      [reference, orderId],
    );
  } else {
    await pool.execute(
      "UPDATE `Order` SET `status` = 'PAID', `paidAt` = CURRENT_TIMESTAMP(3), `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `id` = ?",
      [orderId],
    );
  }
  return getOrderById(orderId);
}

export async function markOrderPaidByReference(reference: string): Promise<number> {
  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    "UPDATE `Order` SET `status` = 'PAID', `paidAt` = CURRENT_TIMESTAMP(3), `updatedAt` = CURRENT_TIMESTAMP(3) WHERE `paymentReference` = ?",
    [reference],
  );
  return result.affectedRows;
}

export async function getAdminStats() {
  const pool = getPool();
  const [[orderStats], [productStats]] = await Promise.all([
    pool.query<RowDataPacket[]>("SELECT COUNT(*) AS c, COALESCE(SUM(`total`),0) AS revenue FROM `Order`"),
    pool.query<RowDataPacket[]>("SELECT COUNT(*) AS c, SUM(CASE WHEN `stock` <= 10 THEN 1 ELSE 0 END) AS low FROM `Product`"),
  ]);
  return {
    ordersCount: Number(orderStats[0]?.c ?? 0),
    revenue: Number(orderStats[0]?.revenue ?? 0),
    lowStockCount: Number(productStats[0]?.low ?? 0),
    productsCount: Number(productStats[0]?.c ?? 0),
  };
}

/* ---------- Home hero ---------- */

const DEFAULT_HOME_HERO_MEDIA: HomeHeroMediaItem[] = [
  {
    src: "/uploads/products/1777305692543-d68b295b-a854-435e-ba2b-20e8728bf6cd.webp",
    alt: "Hydrating Curl Cream",
  },
  { src: "/images/nourish-repair-shampoo.svg", alt: "Nourish and Repair Shampoo" },
  { src: "/images/scalp-revival-serum.svg", alt: "Scalp Revival Serum" },
  { src: "/images/silk-finish-hair-oil.svg", alt: "Silk Finish Hair Oil" },
  { src: "/images/moisture-lock-conditioner.svg", alt: "Moisture Lock Conditioner" },
  { src: "/images/volume-boost-mousse.svg", alt: "Volume Boost Mousse" },
];

export async function getHomeHeroMedia(): Promise<HomeHeroMediaItem[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT `src`, `alt` FROM `HomeHeroMedia` ORDER BY `sortOrder` ASC, `id` ASC",
  );
  if (!rows.length) {
    return clone(DEFAULT_HOME_HERO_MEDIA);
  }
  return clone(
    rows
      .filter((r) => typeof r.src === "string" && String(r.src).trim())
      .map((r) => ({
        src: String(r.src).trim(),
        alt: typeof r.alt === "string" && r.alt.trim() ? r.alt.trim() : "Hair care product",
      })),
  );
}

export async function saveHomeHeroMedia(items: HomeHeroMediaItem[]) {
  const pool = getPool();
  const cleaned = items
    .filter((item) => item.src.trim().length > 0)
    .map((item) => ({
      src: item.src.trim(),
      alt: item.alt.trim() || "Hair care product",
    }));
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute("DELETE FROM `HomeHeroMedia`");
    let sortOrder = 0;
    for (const item of cleaned) {
      await conn.execute(
        "INSERT INTO `HomeHeroMedia` (`sortOrder`, `src`, `alt`) VALUES (?, ?, ?)",
        [sortOrder++, item.src, item.alt],
      );
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  return clone(cleaned);
}
