import { DM_Sans, Fira_Code, Sora } from 'next/font/google';
import '../styles/main.css';

const sora = Sora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-next-display',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-next-sans',
});

const firaCode = Fira_Code({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-next-mono',
});

const THEME_INIT_SCRIPT = `(function(){try{var s=window.localStorage.getItem('portfolio-theme');var t=s==='light'||s==='dark'?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');if(t==='light'){document.documentElement.setAttribute('data-theme','light');}else{document.documentElement.removeAttribute('data-theme');}}catch(e){}})();`;

export const metadata = {
  title: 'AldoAltunar.dev | Ingeniero Frontend & Especialista UX/UI',
  description: 'Portafolio, Dev-Blog y CMS con arquitectura Jamstack (Next.js + FastAPI + PostgreSQL).'
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${sora.variable} ${dmSans.variable} ${firaCode.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
