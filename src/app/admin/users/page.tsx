"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type UserRow = {
  id: number;
  name: string;
  email: string;
  role: "BUYER" | "ADMIN";
  createdAt: string;
  updatedAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [message, setMessage] = useState("Loading users...");
  const [editing, setEditing] = useState<UserRow | null>(null);

  const loadUsers = async () => {
    const response = await fetch("/api/admin/users");
    const data = await response.json();
    if (!response.ok) throw new Error(data.message ?? "Unable to load users.");
    setUsers(data.users ?? []);
  };

  useEffect(() => {
    loadUsers()
      .then(() => setMessage(""))
      .catch((error) => setMessage(error instanceof Error ? error.message : "Unable to load users."));
  }, []);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        role: String(form.get("role") ?? "BUYER"),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "Unable to create user.");
      return;
    }
    formElement.reset();
    setMessage("User created.");
    await loadUsers();
  };

  const onDelete = async (id: number) => {
    const confirmed = window.confirm("Delete this user?");
    if (!confirmed) return;

    const response = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "Unable to delete user.");
      return;
    }
    setMessage("User deleted.");
    await loadUsers();
  };

  const onEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const payload: { id: number; name: string; email: string; role: string; password?: string } = {
      id: editing.id,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      role: String(form.get("role") ?? "BUYER"),
    };
    const password = String(form.get("password") ?? "");
    if (password.trim().length > 0) {
      payload.password = password;
    }

    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "Unable to update user.");
      return;
    }
    setEditing(null);
    setMessage("User updated.");
    await loadUsers();
  };

  return (
    <main className="min-h-screen bg-rose-50">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-fuchsia-950">User Management</h1>
          <Link href="/admin?tab=settings" className="rounded border bg-white px-3 py-2 text-sm">
            Back to Admin
          </Link>
        </div>
        {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}

        <form onSubmit={onCreate} className="mt-5 grid gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
          <input required name="name" placeholder="Full name" className="rounded border p-2 text-sm" />
          <input required type="email" name="email" placeholder="Email" className="rounded border p-2 text-sm" />
          <input required type="password" name="password" placeholder="Password" className="rounded border p-2 text-sm" />
          <select name="role" className="rounded border p-2 text-sm">
            <option value="BUYER">BUYER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button className="rounded bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white">Create User</button>
        </form>

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t">
                  <td className="px-4 py-3">{user.name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{user.role}</td>
                  <td className="px-4 py-3">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(user)}
                        className="rounded border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-xs text-fuchsia-900"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(user.id)}
                        className="rounded border border-pink-200 bg-pink-50 px-2 py-1 text-xs text-pink-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
            <form onSubmit={onEditSubmit} className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
              <h2 className="text-xl font-semibold text-fuchsia-950">Edit User</h2>
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                <input defaultValue={editing.name} required name="name" className="rounded border p-2 text-sm" />
                <input defaultValue={editing.email} required type="email" name="email" className="rounded border p-2 text-sm" />
                <select defaultValue={editing.role} name="role" className="rounded border p-2 text-sm">
                  <option value="BUYER">BUYER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <input type="password" name="password" placeholder="New password (optional)" className="rounded border p-2 text-sm" />
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded border px-3 py-2 text-sm">
                  Cancel
                </button>
                <button className="rounded bg-fuchsia-800 px-4 py-2 text-sm text-white">Save</button>
              </div>
            </form>
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
