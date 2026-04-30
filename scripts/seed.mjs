import "dotenv/config";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

/**
 * @param {string} url
 */
function parseDatabaseUrl(url) {
  if (!url || typeof url !== "string") {
    throw new Error("Set DATABASE_URL in .env (e.g. mysql://root:password@127.0.0.1:3306/hair_haven)");
  }
  if (!url.trim().startsWith("mysql://")) {
    throw new Error("DATABASE_URL must use the mysql:// scheme");
  }
  const u = new URL(url.trim());
  const database = (u.pathname || "").replace(/^\//, "") || "hair_haven";
  let port = u.port ? Number(u.port) : 3306;
  if (!Number.isFinite(port) || port <= 0) {
    port = 3306;
  }
  const user = u.username ? decodeURIComponent(u.username) : "root";
  const password = u.password !== undefined && u.password !== null ? decodeURIComponent(u.password) : "";
  return {
    host: u.hostname || "127.0.0.1",
    port,
    user,
    password,
    database,
  };
}

const PRODUCTS = [
  {
    name: "Hydrating Curl Cream",
    slug: "hydrating-curl-cream",
    description: "Defines curls and locks in moisture for all-day bounce.",
    category: "Styling",
    imageUrl: "/images/hydrating-curl-cream.svg",
    price: 16990,
    stock: 45,
    featured: 1,
  },
  {
    name: "Nourish & Repair Shampoo",
    slug: "nourish-repair-shampoo",
    description: "Cleanses deeply while restoring strength to damaged hair.",
    category: "Shampoo",
    imageUrl: "/images/nourish-repair-shampoo.svg",
    price: 13500,
    stock: 60,
    featured: 1,
  },
  {
    name: "Scalp Revival Serum",
    slug: "scalp-revival-serum",
    description: "Soothes dry scalp and promotes healthy hair growth.",
    category: "Treatment",
    imageUrl: "/images/scalp-revival-serum.svg",
    price: 22000,
    stock: 30,
    featured: 1,
  },
  {
    name: "Silk Finish Hair Oil",
    slug: "silk-finish-hair-oil",
    description: "Adds shine and tames frizz without weighing hair down.",
    category: "Oil",
    imageUrl: "/images/silk-finish-hair-oil.svg",
    price: 18750,
    stock: 35,
    featured: 0,
  },
  {
    name: "Moisture Lock Conditioner",
    slug: "moisture-lock-conditioner",
    description: "Softens strands and helps retain hydration after wash day.",
    category: "Conditioner",
    imageUrl: "/images/moisture-lock-conditioner.svg",
    price: 14250,
    stock: 55,
    featured: 0,
  },
  {
    name: "Volume Boost Mousse",
    slug: "volume-boost-mousse",
    description: "Lightweight hold for fuller-looking hair and long-lasting lift.",
    category: "Styling",
    imageUrl: "/images/volume-boost-mousse.svg",
    price: 15000,
    stock: 40,
    featured: 0,
  },
];

const TESTIMONIALS = [
  {
    name: "Amara O.",
    location: "Lagos",
    rating: 5,
    feedback: "My curls have never looked this healthy. The Hydrating Curl Cream keeps my hair soft all day.",
  },
  {
    name: "Bolanle A.",
    location: "Abuja",
    rating: 5,
    feedback: "Fast delivery and authentic products. The shampoo and conditioner combo is now my weekly routine.",
  },
  {
    name: "Chioma E.",
    location: "Port Harcourt",
    rating: 4,
    feedback: "I love how lightweight the hair oil is. It adds shine without making my hair feel greasy.",
  },
  {
    name: "Halima U.",
    location: "Kano",
    rating: 5,
    feedback: "Customer support was super helpful and delivery was quick. I now buy all my treatments from Hair Haven.",
  },
];

const HOME_HERO_MEDIA = [
  {
    sortOrder: 0,
    src: "/uploads/products/1777305692543-d68b295b-a854-435e-ba2b-20e8728bf6cd.webp",
    alt: "Hydrating Curl Cream",
  },
  { sortOrder: 1, src: "/images/nourish-repair-shampoo.svg", alt: "Nourish and Repair Shampoo" },
  { sortOrder: 2, src: "/images/scalp-revival-serum.svg", alt: "Scalp Revival Serum" },
  { sortOrder: 3, src: "/images/silk-finish-hair-oil.svg", alt: "Silk Finish Hair Oil" },
  { sortOrder: 4, src: "/images/moisture-lock-conditioner.svg", alt: "Moisture Lock Conditioner" },
  { sortOrder: 5, src: "/images/volume-boost-mousse.svg", alt: "Volume Boost Mousse" },
];

async function main() {
  const config = parseDatabaseUrl(process.env.DATABASE_URL);
  const pool = mysql.createPool({ ...config, waitForConnections: true, connectionLimit: 4 });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of ["Favorite", "OrderItem", "Order", "HomeHeroMedia", "Testimonial", "Product", "User"]) {
      await connection.query(`TRUNCATE TABLE \`${table}\``);
    }
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");

    const passwordHash = bcrypt.hashSync("12345678", 10);
    await connection.query(
      "INSERT INTO `User` (`name`, `email`, `passwordHash`, `role`) VALUES (?, ?, ?, ?)",
      ["Ilham", "ilham@hairhaven.ng", passwordHash, "ADMIN"],
    );

    for (const p of PRODUCTS) {
      await connection.query(
        "INSERT INTO `Product` (`name`, `slug`, `description`, `category`, `imageUrl`, `price`, `stock`, `featured`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [p.name, p.slug, p.description, p.category, p.imageUrl, p.price, p.stock, p.featured],
      );
    }

    for (const t of TESTIMONIALS) {
      await connection.query(
        "INSERT INTO `Testimonial` (`name`, `location`, `rating`, `feedback`, `approved`) VALUES (?, ?, ?, ?, 1)",
        [t.name, t.location, t.rating, t.feedback],
      );
    }

    for (const h of HOME_HERO_MEDIA) {
      await connection.query("INSERT INTO `HomeHeroMedia` (`sortOrder`, `src`, `alt`) VALUES (?, ?, ?)", [
        h.sortOrder,
        h.src,
        h.alt,
      ]);
    }

    await connection.commit();
    console.log("Seed complete: admin user, products, testimonials, home hero media.");
    console.log("Admin login: ilham@hairhaven.ng / 12345678");
  } catch (e) {
    await connection.rollback();
    throw e;
  } finally {
    connection.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
