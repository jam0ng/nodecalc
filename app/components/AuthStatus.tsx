"use client";

import { useSession, signIn, signOut } from "next-auth/react";

export function AuthStatus() {
  const { data: session } = useSession();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">{session.user?.email}</span>
        <button
          onClick={() => signOut()}
          className="rounded border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
        >
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => signIn("google")}
      className="rounded border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
    >
      Google 로그인
    </button>
  );
}
