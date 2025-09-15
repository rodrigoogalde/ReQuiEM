import NextAuth from "next-auth"
import { PrismaAdapter } from '@auth/prisma-adapter'
import prisma from '@/src/lib/prisma'
import { emailService } from "@/src/lib/email/email.service"
import { EmailTypesEnum } from "@/src/lib/email/types/email-types.enum"
import GoogleProvider from "next-auth/providers/google";
import MicrosoftEntraID from "@auth/core/providers/microsoft-entra-id";

export const { signIn, signOut, auth, handlers } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  providers: [
      GoogleProvider({
        clientId:     process.env.AUTH_GOOGLE_ID!,       // tu ENV para Google
        clientSecret: process.env.AUTH_GOOGLE_SECRET!,   // tu ENV para Google
        // ⚠️ aquí habilitas el linking automático si ya existe el email
        allowDangerousEmailAccountLinking: true,
      }),
      MicrosoftEntraID({
        clientId:     process.env.AUTH_MICROSOFT_ENTRA_ID_ID!,
        clientSecret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET!,
        issuer:       `https://login.microsoftonline.com/${process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER}/v2.0`,
        authorization: {
          params: { prompt: "select_account" },
        },
        // ⚠️ y aquí también
        allowDangerousEmailAccountLinking: true,
      }),
    ],
  session: {
    strategy: "jwt",
  },
  events: {
    // Este evento se ejecuta SOLO cuando se crea un usuario por primera vez
    async createUser({ user }: { user: { id?: string; email?: string | null; name?: string | null; image?: string | null } }) {
      console.log(`🎉 New user registered: ${user.email}`)
      
      try {
        await emailService.sendEmail({
          to: user.email!,
          type: EmailTypesEnum.NEW_USER_WELCOME,
          payload: {
            user: {
              id: user.id,
              name: user.name || 'Usuario',
              email: user.email!,
              image: user.image,
            },
            provider: 'oauth',
            
            isFirstLogin: true,
          }
        })
        
        console.log(`✅ Welcome email sent to: ${user.email}`)
      } catch (emailError) {
        console.error('❌ Error sending welcome email:', emailError)
      }
    }
  },
})