import React from "react"
import type { Metadata } from 'next'
import { Cormorant_Garamond, Outfit } from 'next/font/google'
import './globals.css'

const _cormorant = Cormorant_Garamond({ 
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const _outfit = Outfit({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Scrisoare Magică - Pentru Lengel Anna',
  description: 'O scrisoare magică pentru Lengel Anna',
  generator: 'v0.app',

}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ro">
      <body className={`font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
