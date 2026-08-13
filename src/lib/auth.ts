import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const adminEmail = process.env.ADMIN_EMAIL;
        const adminHash = process.env.ADMIN_PASSWORD_HASH;
        if (!adminEmail || !adminHash) {
          console.error("ADMIN_EMAIL or ADMIN_PASSWORD_HASH is not configured");
          return null;
        }

        if (
          parsed.data.email.toLowerCase() !== adminEmail.toLowerCase()
        ) {
          return null;
        }

        const valid = await bcrypt.compare(
          parsed.data.password,
          adminHash
        );
        if (!valid) return null;

        return {
          id: "admin",
          email: adminEmail,
          name: "Geo Hernandez",
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    authorized({ auth: session, request }) {
      const path = request.nextUrl.pathname;
      if (path.startsWith("/admin") && !path.startsWith("/admin/login")) {
        return !!session?.user;
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = "admin";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "admin";
      }
      return session;
    },
  },
  trustHost: true,
});
