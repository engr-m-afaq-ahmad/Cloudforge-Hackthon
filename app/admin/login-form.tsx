"use client";

import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/admin/actions";

export default function AdminLogin() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginAction,
    {}
  );

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div className="retro-inset bg-white px-3 py-2 text-sm font-mono text-red-700">
          {state.error}
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="username" className="block text-xs font-mono font-bold">
          USERNAME
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          className="retro-inset w-full bg-white px-3 py-2 text-sm font-mono outline-none"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-xs font-mono font-bold">
          PASSWORD
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="retro-inset w-full bg-white px-3 py-2 text-sm font-mono outline-none"
        />
      </div>
      <button type="submit" disabled={pending} className="retro-btn retro-btn-primary w-full">
        {pending ? "LOGGING IN..." : "LOGIN"}
      </button>
    </form>
  );
}
