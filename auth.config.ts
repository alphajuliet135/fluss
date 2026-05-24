import type { NextAuthConfig } from 'next-auth'

// Edge-compatible auth config — no Node.js-specific imports.
// Used by middleware.ts which runs in the edge runtime.
export const authConfig = {
  trustHost: true,
  providers: [],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth }) {
      return !!auth?.user
    },
  },
} satisfies NextAuthConfig
