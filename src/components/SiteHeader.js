"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/catalog", label: "Каталог" },
  { href: "/catalog/server-equipment-oem-nvidia-servers", label: "Серверы" },
  { href: "/brand/nvidia", label: "NVIDIA" },
  { href: "/request", label: "Заявка" },
];

export default function SiteHeader({ site, productCount }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <span>Поставка IT-оборудования под заказ для РФ и РБ</span>
          <span>{productCount} позиций в каталоге · цена по запросу</span>
        </div>
      </div>
      <header className="nav">
        <div className="nav-inner">
          <button
            className="nav-menu-button"
            type="button"
            aria-expanded={isOpen}
            aria-controls={menuId}
            aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setIsOpen((value) => !value)}
          >
            {isOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            <span>MENU</span>
          </button>
          <Link href="/" className="brand" aria-label="IT Supply RF/BY" onClick={closeMenu}>
            <span className="brand-mark">IT</span>
            <span>{site.name}</span>
          </Link>
          <nav className="nav-links" aria-label="Основная навигация">
            {NAV_LINKS.map((link) => (
              <Link href={link.href} key={link.href}>{link.label}</Link>
            ))}
          </nav>
        </div>
        <nav className={`mobile-nav-panel${isOpen ? " is-open" : ""}`} id={menuId} aria-label="Мобильная навигация">
          {NAV_LINKS.map((link) => (
            <Link href={link.href} key={link.href} onClick={closeMenu}>
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
