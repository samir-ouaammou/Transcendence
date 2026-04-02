import { AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { Adapter, AdapterUser } from "next-auth/adapters";

// Custom adapter that prevents OAuth from overwriting existing user images
function CustomPrismaAdapter(): Adapter {
  const baseAdapter = PrismaAdapter(prisma);

  return {
    ...baseAdapter,
    // Override updateUser to preserve existing image for email-registered users
    updateUser: async (user: Partial<AdapterUser> & Pick<AdapterUser, "id">) => {
      // Get the existing user to check if they have an image
      const existingUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { image: true },
      });

      // If the user already has an image (e.g., from email registration), preserve it
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: user.name,
          email: user.email,
          emailVerified: user.emailVerified,
          // Only update image if user doesn't already have one
          image: existingUser?.image ? undefined : user.image,
        },
      });

      return updatedUser as AdapterUser;
    },
  };
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string | null;
      email: string | null;
      provider?: string;
    };
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    username?: string | null;
    email?: string | null;
    provider?: string;
  }
}

export const authOptions: AuthOptions = {
  adapter: CustomPrismaAdapter(),

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
  ],

  secret: process.env.NEXTAUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  pages: {
    signIn: "/login",
  },

  events: {
    linkAccount: async ({ user }) => {
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email! },
      });

      // Only update fields that shouldn't override existing values
      // Preserve the user's existing image if they already have one (e.g., registered with email)
      await prisma.user.update({
        where: { id: user.id },
        data: {
          username: !existingUser?.username
            ? user.name?.trim().split(" ")[0] || user.email?.split("@")[0]
            : undefined,
          emailVerified: new Date(),
          // Don't update image - preserve existing avatar for email-registered users
        },
      });
    },
  },

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
        });
        token.id = dbUser?.id;
        token.username = dbUser?.username;
        token.email = dbUser?.email;
      }
      if (account) {
        token.provider = account.provider;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string | null;
        session.user.email = token.email as string | null;
        session.user.provider = token.provider;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return baseUrl;
    },

    async signIn({ user, account }) {
      if (account?.provider === "google" || account?.provider === "github") {
        try {
          let dbUser = await prisma.user.findUnique({
            where: { email: user.email! },
          });

          if (!dbUser) {
            dbUser = await prisma.user.create({
              data: {
                email: user.email!,
                username: user.name?.trim().split(" ")[0] || user.email?.split("@")[0],
                image: user.image,
              },
            });
          }
          if (!dbUser) {
            console.error("User not found in DB");
            return false;
          }

          const cookieStore = await cookies();
          if (!dbUser.password) {
            const tmpToken = jwt.sign(
              {
                id: dbUser.id,
                email: dbUser.email,
                username: dbUser.username,
              },
              process.env.JWT_SECRET!,
              { expiresIn: "1h" },
            );
            cookieStore.set("tmpToken", tmpToken, {
              httpOnly: true,
              maxAge: 60 * 60,
              path: "/",
            });
          } else {
            const jwtToken = jwt.sign(
              {
                id: dbUser.id,
                email: dbUser.email,
                username: dbUser.username,
              },
              process.env.JWT_SECRET!,
              { expiresIn: "30d" },
            );

            cookieStore.set("jwtToken", jwtToken, {
              httpOnly: true,
              maxAge: 30 * 24 * 60 * 60,
              path: "/",
            });
            cookieStore.set("User", jwtToken, {
              httpOnly: true,
              maxAge: 30 * 24 * 60 * 60,
              path: "/",
            });
          }

          return true;
        } catch (error) {
          console.error("OAuth signIn error:", error);
          return false;
        }
      }

      return true;
    },
  },
};
