"use client";

import { useActionState } from "react";
import {
  saveSubmissionAction,
  logoutAction,
  type SaveState,
} from "@/app/admin/actions";

type Props = {
  initial: { url: string; label: string; status: "on" | "off"; savedBy: string | null };
  username: string;
};

export default function AdminDashboard({ initial, username }: Props) {
  const [state, action, pending] = useActionState<SaveState, FormData>(
    saveSubmissionAction,
    {}
  );

  return (
    <div className="space-y-5">
      <div className="retro-inset bg-white px-3 py-2 text-xs font-mono flex items-center justify-between gap-2">
        <span>
          LOGGED IN AS: <b>{username}</b>
        </span>
        <form action={logoutAction}>
          <button type="submit" className="retro-btn !py-0.5 !px-2 !text-xs">
            LOGOUT
          </button>
        </form>
      </div>

      <form action={action} className="space-y-4">
        {state.error && (
          <div className="retro-inset bg-white px-3 py-2 text-sm font-mono text-red-700">
            {state.error}
          </div>
        )}
        {state.ok && (
          <div className="retro-inset bg-white px-3 py-2 text-sm font-mono text-green-800">
            SAVED. Navbar updated.
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="url" className="block text-xs font-mono font-bold">
            SUBMISSION LINK URL
          </label>
          <input
            id="url"
            name="url"
            type="url"
            defaultValue={initial.url}
            placeholder="https://forms.example.com/submit"
            className="retro-inset w-full bg-white px-3 py-2 text-sm font-mono outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="label" className="block text-xs font-mono font-bold">
            BUTTON LABEL
          </label>
          <input
            id="label"
            name="label"
            type="text"
            defaultValue={initial.label}
            placeholder="Submissions"
            maxLength={24}
            className="retro-inset w-full bg-white px-3 py-2 text-sm font-mono outline-none"
          />
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-mono font-bold mb-1.5">STATUS</legend>
          <div className="flex gap-4 text-sm font-mono">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="status"
                value="on"
                defaultChecked={initial.status === "on"}
                className="accent-[var(--cf-title-bar)]"
              />
              ON — show in navbar
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="status"
                value="off"
                defaultChecked={initial.status === "off"}
                className="accent-[var(--cf-title-bar)]"
              />
              OFF — hidden
            </label>
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={pending}
          className="retro-btn retro-btn-primary"
        >
          {pending ? "SAVING..." : "SAVE"}
        </button>
      </form>

      <div className="retro-inset bg-white px-3 py-2 text-xs font-mono text-gray-600">
        LINK LAST SAVED BY:{" "}
        <b className="text-gray-900">{initial.savedBy || "—"}</b>
      </div>
    </div>
  );
}
