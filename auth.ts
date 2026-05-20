import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectToDatabase } from "@/lib/db/connect";
import { loginSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";

type ClintraUser = {
  id: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          throw new Error("Enter a valid email and password.");
        }

        await connectToDatabase();

        const user = await User.findOne({ email: parsed.data.email.toLowerCase().trim() });

        if (!user || !user.password) {
          throw new Error("Invalid email or password.");
        }

        if (!user.isActive) {
          throw new Error("This account has been disabled.");
        }

        if (!user.isEmailVerified) {
          throw new Error("Please verify your email before logging in.");
        }

        const passwordMatches = await bcrypt.compare(parsed.data.password, user.password);

        if (!passwordMatches) {
          throw new Error("Invalid email or password.");
        }

        return {
          id: String(user._id),
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        } satisfies ClintraUser;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      const clintraUser = user as ClintraUser | undefined;

      if (clintraUser) {
        token.role = clintraUser.role;
        token.isEmailVerified = clintraUser.isEmailVerified;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = String(token.role ?? "");
        session.user.isEmailVerified = Boolean(token.isEmailVerified);
      }

      return session;
    },
  },
});
