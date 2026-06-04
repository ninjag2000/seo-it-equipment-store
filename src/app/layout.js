import "./globals.css";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { SITE, stats } from "@/lib/catalog";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "IT Supply RF/BY: AI-серверы, storage, сети и запчасти под заказ",
    template: "%s | IT Supply RF/BY",
  },
  description: "B2B-каталог IT-оборудования и комплектующих: AI/GPU-серверы, enterprise storage, networking, power, backup, spare parts, FRU, кабели, лицензии и сервисные комплекты.",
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
                <p className="muted">
                  Каталог поставок для инфраструктурных проектов: premium-системы,
                  серверные комплектующие, storage FRU, сети, питание, UPS,
                  лицензии и сервисный запас.
                </p>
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
