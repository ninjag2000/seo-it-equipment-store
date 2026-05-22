import "./globals.css";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { SITE, stats } from "@/lib/catalog";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "IT Supply RF/BY: серверы, GPU, UPS и комплектующие под заказ",
    template: "%s | IT Supply RF/BY",
  },
  description: "B2B-каталог востребованного IT-оборудования: серверы, NVIDIA GPU, сетевое оборудование, ИБП, блоки питания, запасные части и аксессуары.",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: SITE.name,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <div className="site-shell">
          <SiteHeader site={SITE} productCount={stats.productCount} />
          <main className="main">{children}</main>
          <footer className="footer">
            <div className="container footer-grid">
              <div>
                <h3>{SITE.name}</h3>
                <p className="muted">B2B-каталог дефицитного IT-оборудования, серверных компонентов, GPU, сетей, ИБП и сервисных запасных частей.</p>
              </div>
              <div>
                <h3>Каталог</h3>
                <p className="small"><Link href="/catalog">Все товары</Link></p>
                <p className="small"><Link href="/request">Запросить поставку</Link></p>
              </div>
              <div>
                <h3>Контакты</h3>
                <p className="small">{SITE.email}</p>
                <p className="small">Telegram: placeholder</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
