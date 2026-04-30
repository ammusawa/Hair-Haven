"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import type { ProductDTO } from "@/lib/types";
import { CART_UPDATED_EVENT, getCartItemCount } from "@/lib/cart";
import { getLikedCount, LIKES_UPDATED_EVENT } from "@/lib/likes";

type AuthUser = {
  id: number;
  name: string;
  email: string;
  role?: "BUYER" | "ADMIN";
};

const hairCategories = [
  "All",
  "Shampoo",
  "Conditioner",
  "Treatment",
  "Styling",
  "Oil",
];

const brands = ["Hair Haven", "Shea Glow", "Curl Bloom", "Silk Root", "Natura Luxe"];

export function SiteHeader() {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [suggestions, setSuggestions] = useState<ProductDTO[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [cartCount, setCartCount] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [openMenu, setOpenMenu] = useState<"categories" | "brands" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [welcomeNotice, setWelcomeNotice] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const searchContainerRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const welcome = window.sessionStorage.getItem("hair_haven_login_welcome");
    if (welcome) {
      setWelcomeNotice(welcome);
      window.sessionStorage.removeItem("hair_haven_login_welcome");
      const timer = window.setTimeout(() => setWelcomeNotice(""), 4500);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setMobileMenuOpen(false), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const updateCount = () => setCartCount(getCartItemCount());
    updateCount();

    window.addEventListener(CART_UPDATED_EVENT, updateCount);
    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  useEffect(() => {
    const syncLikes = () => setLikeCount(getLikedCount());
    syncLikes();

    window.addEventListener(LIKES_UPDATED_EVENT, syncLikes);
    window.addEventListener("storage", syncLikes);

    return () => {
      window.removeEventListener(LIKES_UPDATED_EVENT, syncLikes);
      window.removeEventListener("storage", syncLikes);
    };
  }, []);

  useEffect(() => {
    if (!user?.id) {
      setLikeCount(getLikedCount());
      return;
    }
    fetch("/api/favorites")
      .then((response) => response.json())
      .then((data: { favorites?: number[] }) => {
        setLikeCount(data.favorites?.length ?? 0);
      })
      .catch(() => setLikeCount(getLikedCount()));
  }, [user?.id]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  }

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await logout();
  };

  const onSearchSubmit = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    const term = search.trim();
    const params = new URLSearchParams();
    if (term) params.set("search", term);
    if (categoryFilter && categoryFilter !== "All") {
      params.set("category", categoryFilter);
    }
    const query = params.toString();
    window.location.href = query ? `/?${query}` : "/";
  };

  const goToSuggestion = (item: ProductDTO) => {
    setShowSuggestions(false);
    setActiveSuggestion(-1);
    window.location.href = `/products/${item.slug}`;
  };

  const highlightMatch = (text: string, term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return text;
    const lower = text.toLowerCase();
    const lowerTerm = trimmed.toLowerCase();
    const start = lower.indexOf(lowerTerm);
    if (start < 0) return text;
    const end = start + trimmed.length;
    return (
      <>
        {text.slice(0, start)}
        <mark className="rounded bg-fuchsia-100 px-0.5 text-fuchsia-900">
          {text.slice(start, end)}
        </mark>
        {text.slice(end)}
      </>
    );
  };

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      return;
    }

    const timer = window.setTimeout(async () => {
      const params = new URLSearchParams();
      params.set("search", term);
      if (categoryFilter !== "All") params.set("category", categoryFilter);
      params.set("limit", "6");
      const response = await fetch(`/api/products?${params.toString()}`);
      const data = (await response.json()) as ProductDTO[];
      setSuggestions(data);
      setShowSuggestions(true);
      setActiveSuggestion(-1);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [search, categoryFilter]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!searchContainerRef.current) return;
      const target = event.target as Node;
      if (!searchContainerRef.current.contains(target)) {
        setShowSuggestions(false);
        setActiveSuggestion(-1);
      }
    };

    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, []);

  const cancelCloseMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const closeMenuSoon = () => {
    cancelCloseMenu();
    closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), 320);
  };

  const isAdmin = user?.role === "ADMIN";

  const navDropdownPanelClass =
    "rounded-xl border-2 border-fuchsia-300 bg-fuchsia-50/95 p-2 shadow-2xl shadow-fuchsia-950/20 ring-1 ring-fuchsia-900/10 backdrop-blur-md";

  return (
    <header className="relative z-50 border-b border-fuchsia-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-4">
        {welcomeNotice && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {welcomeNotice}
          </div>
        )}
        {isAdmin ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/admin" className="text-2xl font-bold text-fuchsia-900">
                Hair Haven Admin
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="rounded-md border border-fuchsia-200 p-2 text-fuchsia-900 md:hidden"
                aria-label="Toggle admin navigation"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </button>
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-xs font-semibold text-fuchsia-900">
                  ADMIN
                </span>
                <span className="ml-1 text-sm text-fuchsia-800">Hi, {user?.name}</span>
                <button
                  onClick={() => setShowLogoutModal(true)}
                  aria-label="Logout"
                  title="Logout"
                  className="rounded-md bg-fuchsia-800 p-2 text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="m16 17 5-5-5-5" />
                    <path d="M21 12H9" />
                  </svg>
                </button>
              </div>
            </div>
            <div className={`${mobileMenuOpen ? "flex" : "hidden"} flex-wrap items-center justify-between gap-3 border-t border-fuchsia-100 pt-3 md:flex`}>
              <nav className="flex items-center gap-4 text-sm font-medium text-fuchsia-900">
                <Link href="/admin" className={pathname === "/admin" ? "text-fuchsia-700 underline" : ""}>
                  Dashboard
                </Link>
                <Link href="/admin/products" className={pathname?.startsWith("/admin/products") ? "text-fuchsia-700 underline" : ""}>
                  Inventory
                </Link>
                <Link href="/admin/orders" className={pathname?.startsWith("/admin/orders") ? "text-fuchsia-700 underline" : ""}>
                  Orders
                </Link>
                <Link href="/admin/testimonials" className={pathname?.startsWith("/admin/testimonials") ? "text-fuchsia-700 underline" : ""}>
                  Testimonials
                </Link>
                <Link href="/admin/users" className={pathname?.startsWith("/admin/users") ? "text-fuchsia-700 underline" : ""}>
                  Users
                </Link>
                <Link href="/" className="text-fuchsia-700">
                  View Store
                </Link>
              </nav>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/" className="text-2xl font-bold text-fuchsia-900">
                Hair Haven
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="rounded-md border border-fuchsia-200 p-2 text-fuchsia-900 md:hidden"
                aria-label="Toggle navigation menu"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </button>
              <form
                ref={searchContainerRef}
                onSubmit={onSearchSubmit}
                className={`${mobileMenuOpen ? "block" : "hidden"} relative w-full md:block md:w-auto md:flex-1 md:max-w-xl`}
              >
                <div className="grid grid-cols-[1fr_auto_auto] gap-2">
                  <input
                    value={search}
                    onChange={(event) => {
                      const value = event.target.value;
                      setSearch(value);
                      setActiveSuggestion(-1);
                      if (value.trim().length < 2) {
                        setSuggestions([]);
                        setShowSuggestions(false);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (!showSuggestions || suggestions.length === 0) return;

                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setActiveSuggestion((prev) =>
                          prev >= suggestions.length - 1 ? 0 : prev + 1,
                        );
                        return;
                      }

                      if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setActiveSuggestion((prev) =>
                          prev <= 0 ? suggestions.length - 1 : prev - 1,
                        );
                        return;
                      }

                      if (event.key === "Enter" && activeSuggestion >= 0) {
                        event.preventDefault();
                        goToSuggestion(suggestions[activeSuggestion]);
                        return;
                      }

                      if (event.key === "Escape") {
                        setShowSuggestions(false);
                        setActiveSuggestion(-1);
                      }
                    }}
                    onFocus={() => {
                      if (suggestions.length > 0) setShowSuggestions(true);
                    }}
                    placeholder="Search products..."
                    className="w-full rounded-full border border-fuchsia-200 bg-fuchsia-50 px-4 py-2 text-sm outline-none focus:border-fuchsia-400"
                  />
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-2 text-sm text-fuchsia-800 outline-none focus:border-fuchsia-400"
                  >
                    {hairCategories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <button className="rounded-full bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white">
                    Search
                  </button>
                </div>
                {showSuggestions && (
                  <div className="absolute left-0 right-0 z-30 mt-2 rounded-xl border border-fuchsia-100 bg-white p-2 shadow-lg">
                    {suggestions.length === 0 ? (
                      <p className="px-2 py-2 text-sm text-slate-500">No matching products found.</p>
                    ) : (
                      suggestions.map((item, index) => (
                        <Link
                          key={item.id}
                          href={`/products/${item.slug}`}
                          onClick={() => setShowSuggestions(false)}
                          onMouseEnter={() => setActiveSuggestion(index)}
                          className={`block rounded-md px-3 py-2 text-sm text-fuchsia-900 hover:bg-fuchsia-50 ${
                            index === activeSuggestion ? "bg-fuchsia-50" : ""
                          }`}
                        >
                          <span className="font-medium">{highlightMatch(item.name, search)}</span>
                          <span className="ml-2 text-xs text-slate-500">{item.category}</span>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </form>

              <div className={`${mobileMenuOpen ? "flex" : "hidden"} items-center gap-2 md:flex`}>
                <Link
                  href="/products"
                  aria-label="Products"
                  title="Products"
                  className="rounded-md border border-fuchsia-200 bg-fuchsia-50 p-2 text-fuchsia-800"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M3 7h18M5 7l1 13h12l1-13M9 7V5a3 3 0 0 1 6 0v2" />
                  </svg>
                </Link>
                <Link
                  href="/likes"
                  aria-label="Liked products"
                  title="Liked products"
                  className="relative rounded-md border border-fuchsia-200 bg-fuchsia-50 p-2 text-fuchsia-800"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                    <path d="M12 21s-6.7-4.4-9.6-8.1C-.6 8.8 2 3 6.8 3c2.1 0 4 1.1 5.2 2.8C13.2 4.1 15.1 3 17.2 3 22 3 24.6 8.8 21.6 12.9 18.7 16.6 12 21 12 21z" />
                  </svg>
                  {likeCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 rounded-full bg-pink-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {likeCount > 99 ? "99+" : likeCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/cart"
                  aria-label="Cart"
                  title="Cart"
                  className="relative rounded-md border border-fuchsia-200 bg-fuchsia-50 p-2 text-fuchsia-800"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="9" cy="20" r="1" />
                    <circle cx="17" cy="20" r="1" />
                    <path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.76L21 7H7" />
                  </svg>
                  {cartCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 rounded-full bg-fuchsia-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/orders"
                  aria-label="Orders"
                  title="Orders"
                  className="rounded-md border border-fuchsia-200 bg-fuchsia-50 p-2 text-fuchsia-800"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M9 12l2 2 4-4" />
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </Link>

                {user ? (
                  <>
                    <span className="ml-1 text-sm text-fuchsia-800">Hi, {user.name}</span>
                    <button
                      onClick={() => setShowLogoutModal(true)}
                      aria-label="Logout"
                      title="Logout"
                      className="rounded-md bg-fuchsia-800 p-2 text-white"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <path d="m16 17 5-5-5-5" />
                        <path d="M21 12H9" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="text-sm text-pink-700">
                      Login
                    </Link>
                    <Link href="/register" className="rounded-md bg-pink-600 px-3 py-2 text-sm font-medium text-white">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className={`${mobileMenuOpen ? "flex" : "hidden"} flex-wrap items-center justify-between gap-3 border-t border-fuchsia-100 pt-3 md:flex`}>
              <nav className="flex items-center gap-4 text-sm font-medium text-fuchsia-900">
                <Link href="/">Home</Link>
                <Link href="/products?new=1">New!</Link>
                <Link href="/products">Products</Link>
                <div
                  className="relative"
                  onMouseEnter={() => {
                    cancelCloseMenu();
                    setOpenMenu("categories");
                  }}
                  onMouseLeave={closeMenuSoon}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu((prev) => (prev === "categories" ? null : "categories"))
                    }
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-fuchsia-50"
                    aria-expanded={openMenu === "categories"}
                    aria-haspopup="true"
                  >
                    Hair Categories
                    <span className="text-xs">▾</span>
                  </button>
                  <div
                    className={`absolute left-0 top-full z-[60] w-52 pt-1 transition ${
                      openMenu === "categories"
                        ? "visible opacity-100"
                        : "invisible opacity-0 pointer-events-none"
                    }`}
                    onMouseEnter={cancelCloseMenu}
                    onMouseLeave={closeMenuSoon}
                  >
                    <div className={navDropdownPanelClass}>
                    {hairCategories.map((item) => (
                      <Link
                        key={item}
                        href={`/products?category=${encodeURIComponent(item)}`}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-md px-3 py-2 text-sm font-medium text-fuchsia-950 hover:bg-white/90"
                      >
                        {item}
                      </Link>
                    ))}
                    </div>
                  </div>
                </div>
                <div
                  className="relative"
                  onMouseEnter={() => {
                    cancelCloseMenu();
                    setOpenMenu("brands");
                  }}
                  onMouseLeave={closeMenuSoon}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu((prev) => (prev === "brands" ? null : "brands"))}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-fuchsia-50"
                    aria-expanded={openMenu === "brands"}
                    aria-haspopup="true"
                  >
                    Brands
                    <span className="text-xs">▾</span>
                  </button>
                  <div
                    className={`absolute left-0 top-full z-[60] w-52 pt-1 transition ${
                      openMenu === "brands"
                        ? "visible opacity-100"
                        : "invisible opacity-0 pointer-events-none"
                    }`}
                    onMouseEnter={cancelCloseMenu}
                    onMouseLeave={closeMenuSoon}
                  >
                    <div className={navDropdownPanelClass}>
                    {brands.map((item) => (
                      <Link
                        key={item}
                        href={`/products?brand=${encodeURIComponent(item)}`}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-md px-3 py-2 text-sm font-medium text-fuchsia-950 hover:bg-white/90"
                      >
                        {item}
                      </Link>
                    ))}
                    </div>
                  </div>
                </div>
              </nav>
            </div>
          </>
        )}
      </div>
      {isMounted &&
        showLogoutModal &&
        createPortal(
          <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/35 p-4">
            <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
              <h2 className="text-lg font-semibold text-fuchsia-950">Confirm Logout</h2>
              <p className="mt-2 text-sm text-slate-600">
                Are you sure you want to logout from your account?
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmLogout}
                  className="rounded-md bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </header>
  );
}
