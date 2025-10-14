
"use client"
import { useAuth } from "@/firebase"
import { getIdToken } from "firebase/auth";
import { ReactNode, useEffect } from "react";

// HACK: This is a workaround for a bug in Next.js that prevents us from
// getting the user from the auth object in a server action.
async function setCookie(name: string, value: string) {
  await fetch('/api/auth/set-cookie', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, value })
  });
}

async function deleteCookie(name: string) {
  await fetch('/api/auth/delete-cookie', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name })
  });
}

export function AuthProvider({children}: {children: ReactNode}) {
  const auth = useAuth();
  useEffect(() => {
    return auth.onIdTokenChanged(async (user) => {
      if (user) {
        const token = await getIdToken(user);
        await setCookie('firebase-token', token);
      } else {
        await deleteCookie('firebase-token');
      }
    });
  }, [auth]);

  return <>{children}</>;
}
