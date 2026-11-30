import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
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

export class CustomAuthError extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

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
          throw new CustomAuthError("validation_error");
        }

        await connectToDatabase();

        const user = await User.findOne({ email: parsed.data.email.toLowerCase().trim() });

        if (!user || !user.password) {
          throw new CustomAuthError("invalid_credentials");
        }

        if (!user.isActive) {
          throw new CustomAuthError("account_disabled");
        }

        if (!user.isEmailVerified) {
          throw new CustomAuthError("email_not_verified");
        }

        const passwordMatches = await bcrypt.compare(parsed.data.password, user.password);

        if (!passwordMatches) {
          throw new CustomAuthError("invalid_credentials");
        }

        if (user.mustChangePassword) {
          throw new CustomAuthError("password_setup_required");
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
    redirect({ url, baseUrl }) {
      // Only allow same-origin destinations. Reject backslashes explicitly
      // because URL parsers normalize them to slashes in special schemes.
      if (url.includes("\\")) {
        return baseUrl;
      }

      try {
        const base = new URL(baseUrl);
        const target = new URL(url, base);
        return target.origin === base.origin ? target.toString() : baseUrl;
      } catch {
        return baseUrl;
      }
    },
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
  secret: process.env.AUTH_SECRET,
});
