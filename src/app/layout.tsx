import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/ui/Providers'

export const metadata: Metadata = {
  title: 'Arabčina pre Slovákov · تعلّم العربية',
  description: 'Cvič arabské písanie, učia sa slovíčka. Pre slovenských študentov arabčiny.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sk" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@300;400;600;900&family=Cinzel:wght@400;600&family=Lato:wght@300;400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-navy text-sand min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
