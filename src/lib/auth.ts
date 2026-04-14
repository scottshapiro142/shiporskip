import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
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
  ],
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    async jwt({ token, user }) {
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
  },
  trustHost: true,
});
