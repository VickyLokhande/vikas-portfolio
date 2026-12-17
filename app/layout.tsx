import './globals.css';
import { Manrope } from 'next/font/google';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });
const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(site),
  title: 'Vikas Sanjay Lokhande | Python Developer & Data Analyst',
  description: 'Portfolio of Vikas Sanjay Lokhande, an MCA student working with Python, SQL, Power BI, and data analysis.',
  openGraph: { title: 'Vikas Sanjay Lokhande | Python Developer & Data Analyst', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
