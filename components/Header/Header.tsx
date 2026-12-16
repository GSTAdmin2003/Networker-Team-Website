"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { FaBars, FaChevronDown, FaTelegram, FaWhatsapp, FaXmark } from "react-icons/fa6";
import { ExternalLink } from "@/components/ExternalLink";
import { serviceIcons } from "@/components/icons";
import type { HeaderDictionary } from "@/lib/i18n";
import { localeLabels, localePath, type Locale } from "@/lib/i18n/config";
import { brand, contacts, serviceAnchor, serviceIds } from "@/lib/site";
import { useActiveSection, type SectionId } from "@/lib/useActiveSection";
import styles from "./Header.module.css";

// Order of the pills matches the original site.
const switcherOrder: Locale[] = ["ka", "ru", "en"];

type Props = {
  locale: Locale;
  dict: HeaderDictionary;
  /** Prefix for the section anchors: empty on the home page, its path elsewhere. */
  home?: string;
};

export function Header({ locale, dict, home = "" }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  // Desktop mega menu opens on :hover / :focus-within in CSS; this flag
  // lets Escape (or picking a link) hide it until the next fresh interaction.
  const [megaDismissed, setMegaDismissed] = useState(false);

  const servicesItem = useRef<HTMLLIElement>(null);
  const servicesLink = useRef<HTMLAnchorElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const megaMenu = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  // Read by the global Escape handler, which is registered once.
  const menuOpenRef = useRef(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Hiding the menu would leave a focused link invisible and the browser
      // would drop focus to <body>; hand it back to the trigger instead.
      if (menuOpenRef.current) {
        // Done here, not in the menu's own listener: closing commits (and
        // removes that listener) before the browser would get to run it.
        menuToggle.current?.focus();
      } else if (servicesItem.current?.contains(document.activeElement)) {
        servicesLink.current?.focus();
      }
      setMenuOpen(false);
      setServicesOpen(false);
      setMegaDismissed(true);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lets page-level CSS react to the open menu (the mobile action bar hides).
  useEffect(() => {
    menuOpenRef.current = menuOpen;
    const root = document.documentElement;
    if (menuOpen) root.setAttribute("data-menu-open", "");
    else root.removeAttribute("data-menu-open");
    return () => root.removeAttribute("data-menu-open");
  }, [menuOpen]);

  // While the mobile menu is open: Tab cycles through the menu and its toggle,
  // Escape (handled globally above) returns focus to the toggle, and the page
  // behind does not scroll.
  useEffect(() => {
    if (!menuOpen) return;
    const toggle = menuToggle.current;

    function focusables(): HTMLElement[] {
      const links = Array.from(
        navRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [],
      ).filter((el) => servicesOpen || !megaMenu.current?.contains(el));
      return toggle ? [...links, toggle] : links;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      event.preventDefault();
      const index = items.indexOf(document.activeElement as HTMLElement);
      const step = event.shiftKey ? -1 : 1;
      const next =
        index === -1
          ? event.shiftKey
            ? items.length - 1
            : 0
          : (index + step + items.length) % items.length;
      items[next].focus();
    }

    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
    };
  }, [menuOpen, servicesOpen]);

  // The scroll-spy only applies on the home page; elsewhere (e.g. the 404
  // page) none of its sections exist, so no nav item is current.
  const spied = useActiveSection();
  const active = home ? null : spied;
  const current = (section: SectionId) =>
    active === section ? { "aria-current": "location" as const, className: styles.active } : {};

  function closeAll() {
    setMenuOpen(false);
    setServicesOpen(false);
    setMegaDismissed(true);
  }

  function onServicesBlur(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setMegaDismissed(false);
    }
  }

  const megaClasses = [
    styles.navItem,
    styles.hasMegaMenu,
    servicesOpen ? styles.open : "",
    megaDismissed ? styles.dismissed : "",
  ].join(" ");

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link
          href={`${localePath(locale)}#top`}
          className={styles.logo}
          aria-label={dict.a11y.home}
          onClick={closeAll}
        >
          <Image
            src="/images/logo-main.webp"
            alt=""
            width={46}
            height={45}
            className={styles.logoImg}
            unoptimized
            priority
          />
          <span className={styles.brandText}>
            <span className={styles.brandTitle}>{brand.title}</span>
            <span className={styles.brandSubtitle}>{brand.subtitle}</span>
          </span>
        </Link>

        <nav
          ref={navRef}
          id="mainNav"
          aria-label={dict.a11y.mainNav}
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}
        >
          <ul className={styles.navList}>
            <li className={styles.navItem}>
              <a href={`${home}#top`} onClick={closeAll} {...current("hero")}>
                {dict.nav.home}
              </a>
            </li>
            <li
              ref={servicesItem}
              className={megaClasses}
              onPointerLeave={() => setMegaDismissed(false)}
              onBlur={onServicesBlur}
            >
              <div className={styles.servicesRow}>
                <a
                  ref={servicesLink}
                  href={`${home}#services`}
                  onClick={closeAll}
                  {...current("services")}
                >
                  {dict.nav.services}
                  <FaChevronDown className={styles.arrow} aria-hidden />
                </a>
                <button
                  type="button"
                  className={styles.servicesToggle}
                  aria-expanded={servicesOpen}
                  aria-controls="servicesMenu"
                  aria-label={dict.a11y.toggleServices}
                  onClick={() => setServicesOpen((open) => !open)}
                >
                  <FaChevronDown className={styles.arrow} aria-hidden />
                </button>
              </div>
              <div ref={megaMenu} className={styles.megaMenu} id="servicesMenu">
                <div className={styles.megaContent}>
                  <p className={styles.megaTitle}>{dict.nav.ourServices}</p>
                  <ul className={styles.servicesList}>
                    {serviceIds.map((id) => {
                      const Icon = serviceIcons[id];
                      return (
                        <li key={id}>
                          <a href={`${home}#${serviceAnchor(id)}`} onClick={closeAll}>
                            <Icon aria-hidden /> {dict.serviceTitles[id]}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </li>
            <li className={styles.navItem}>
              <a href={`${home}#about`} onClick={closeAll} {...current("about")}>
                {dict.nav.about}
              </a>
            </li>
            <li className={styles.navItem}>
              <a href={`${home}#contact`} onClick={closeAll} {...current("contact")}>
                {dict.nav.contact}
              </a>
            </li>
          </ul>
        </nav>

        <div className={styles.utils}>
          <nav className={styles.langSwitch} aria-label={dict.a11y.languages}>
            {switcherOrder.map((l) => (
              <Link
                key={l}
                href={localePath(l)}
                prefetch={false}
                hrefLang={l}
                title={dict.languageNames[l]}
                className={`${styles.langPill} ${l === locale ? styles.langActive : ""}`}
                aria-current={l === locale ? "page" : undefined}
              >
                {localeLabels[l]}
              </Link>
            ))}
          </nav>
          <div className={styles.socials}>
            <ExternalLink
              href={contacts.telegram}
              className={`${styles.social} ${styles.telegram}`}
              aria-label="Telegram"
            >
              <FaTelegram aria-hidden />
            </ExternalLink>
            <ExternalLink
              href={contacts.whatsapp}
              className={`${styles.social} ${styles.whatsapp}`}
              aria-label="WhatsApp"
            >
              <FaWhatsapp aria-hidden />
            </ExternalLink>
          </div>
          <button
            ref={menuToggle}
            type="button"
            className={styles.menuToggle}
            aria-controls="mainNav"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? dict.a11y.closeMenu : dict.a11y.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <FaXmark aria-hidden /> : <FaBars aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}
