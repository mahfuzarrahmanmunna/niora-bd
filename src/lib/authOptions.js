import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import CredentialsProvider from "next-auth/providers/credentials";
import { dbConnect } from "@/lib/dbConnect";
import { authorizeAdmin, isAdminEmail } from "@/lib/adminAccount";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          if (isAdminEmail(credentials.email)) {
            const admin = await authorizeAdmin(credentials.password);
            return (
              admin && {
                id: admin._id.toString(),
                email: admin.email,
                name: admin.name,
                image: admin.image,
                role: admin.role,
              }
            );
          }

          const collection = await dbConnect("users");
          const user = await collection.findOne({ email: credentials.email });

          if (!user || !user.password) {
            return null;
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            return null;
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account.provider === "google" || account.provider === "facebook") {
        if (isAdminEmail(user.email)) return false;
        try {
          const collection = await dbConnect("users");
          let existingUser = await collection.findOne({ email: user.email });

          if (!existingUser) {
            const newUser = {
              name: user.name,
              email: user.email,
              image: user.image,
              role: "user",
              provider: account.provider,
              providerId: account.providerAccountId,
              verified: true,
              createdAt: new Date(),
            };
            const result = await collection.insertOne(newUser);
            existingUser = { ...newUser, _id: result.insertedId };
          }

          user.id = existingUser._id.toString();
          user.role = existingUser.role || "user";
          return true;
        } catch (error) {
          console.error("Error during social sign-in:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
      }

      if (token.sub || token.email) {
        try {
          const collection = await dbConnect("users");
          const dbUser = ObjectId.isValid(token.sub)
            ? await collection.findOne({ _id: new ObjectId(token.sub) })
            : token.email
              ? await collection.findOne({ email: token.email })
              : null;

          if (dbUser) {
            token.sub = dbUser._id.toString();
            token.role = dbUser.role;
            token.name = dbUser.name;
            token.email = dbUser.email;
            token.picture = dbUser.image;
          }
        } catch (error) {
          console.error("Error refreshing token from DB:", error);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.sub) session.user.id = token.sub;
        if (token.role) session.user.role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/sign-in",
    signUp: "/sign-up",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
