import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import { z } from "zod";

// Build providers array - only include OAuth providers if credentials are available
const providers = [
  ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
    ? [Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
      })]
    : []),
  ...(process.env.AUTH_APPLE_ID && process.env.AUTH_APPLE_SECRET
    ? [Apple({
        clientId: process.env.AUTH_APPLE_ID,
        clientSecret: process.env.AUTH_APPLE_SECRET,
      })]
    : []),
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (credentials) => {
      const parsedCredentials = z
        .object({ email: z.string().email(), password: z.string().min(1) })
        .safeParse(credentials);

      if (!parsedCredentials.success) {
        return null;
      }

      const { email } = parsedCredentials.data;

      // For MVP: create/find user in DB
      // TODO: Implement proper password hashing and verification
      const { db, schema } = await import("@/lib/db");
      const { eq } = await import("drizzle-orm");

      let users = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, email))
        .limit(1);

      if (users.length === 0) {
        const [newUser] = await db
          .insert(schema.users)
          .values({ email, name: email.split("@")[0] })
          .returning();
        users = [newUser];
      }

      return {
        id: String(users[0].id),
        email: users[0].email,
        name: users[0].name,
        image: users[0].avatar,
      };
    },
  }),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      // For OAuth providers, ensure user exists in DB
      if (account?.provider !== "credentials" && user?.email) {
        const { db, schema } = await import("@/lib/db");
        const { eq } = await import("drizzle-orm");

        let users = await db
          .select()
          .from(schema.users)
          .where(eq(schema.users.email, user.email))
          .limit(1);

        if (users.length === 0) {
          // Create new user from OAuth
          const [newUser] = await db
            .insert(schema.users)
            .values({
              email: user.email,
              name: user.name || user.email?.split("@")[0],
              avatar: user.image,
              nextAuthId: user.id, // Store the OAuth provider's user ID
            })
            .returning();
          user.id = String(newUser.id);
        } else {
          // Update existing user with current OAuth data
          await db
            .update(schema.users)
            .set({
              avatar: user.image || users[0].avatar,
              name: user.name || users[0].name,
              nextAuthId: user.id,
            })
            .where(eq(schema.users.id, users[0].id));
          user.id = String(users[0].id);
        }
      }
      return true;
    },
  },
  trustHost: true,
});
