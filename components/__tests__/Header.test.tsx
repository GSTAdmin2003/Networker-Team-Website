import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Header } from "@/components/Header/Header";
import { getDictionary, toHeaderDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

function setup(locale: Locale = "en") {
  const dict = toHeaderDictionary(getDictionary(locale));
  const user = userEvent.setup();
  const utils = render(<Header locale={locale} dict={dict} />);
  const toggle = screen.getByRole("button", { name: dict.a11y.openMenu });
  return { ...utils, dict, user, toggle };
}

describe("Header mobile menu", () => {
  it("toggles aria-expanded and its label", async () => {
    const { dict, user, toggle } = setup();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "mainNav");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName(dict.a11y.closeMenu);

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("flags the open menu on <html> only while it is open", async () => {
    const { user, toggle, unmount } = setup();
    const root = document.documentElement;
    expect(root).not.toHaveAttribute("data-menu-open");
    await user.click(toggle);
    expect(root).toHaveAttribute("data-menu-open");
    await user.click(toggle);
    expect(root).not.toHaveAttribute("data-menu-open");
    await user.click(toggle);
    unmount();
    expect(root).not.toHaveAttribute("data-menu-open");
  });

  it("closes on Escape", async () => {
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("returns focus to the toggle when Escape closes the menu", async () => {
    const { dict, user, toggle } = setup();
    await user.click(toggle);
    screen.getByRole("link", { name: dict.nav.about }).focus();
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("returns focus to the toggle on Escape when React commits between listeners", async () => {
    // A real browser runs a microtask checkpoint after each listener, so React
    // commits the close (and its effect cleanups) before the next listener runs.
    const addListener = document.addEventListener.bind(document);
    const removeListener = document.removeEventListener.bind(document);
    const wrapped = new Map<EventListenerOrEventListenerObject, EventListener>();
    const spyAdd = vi.spyOn(document, "addEventListener").mockImplementation((type, listener, options) => {
      if (type !== "keydown" || typeof listener !== "function") return addListener(type, listener, options);
      const wrapper: EventListener = (event) => act(() => listener(event));
      wrapped.set(listener, wrapper);
      addListener(type, wrapper, options);
    });
    const spyRemove = vi.spyOn(document, "removeEventListener").mockImplementation((type, listener, options) => {
      removeListener(type, (listener && wrapped.get(listener)) ?? listener, options);
    });
    try {
      const { dict, user, toggle } = setup();
      await user.click(toggle);
      const home = screen.getByRole("link", { name: dict.nav.home });
      home.focus();
      home.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(toggle).toHaveFocus();
    } finally {
      spyAdd.mockRestore();
      spyRemove.mockRestore();
    }
  });

  it("keeps Tab and Shift+Tab inside the toggle and the open menu", async () => {
    const { dict, user, toggle } = setup();
    await user.click(toggle);
    expect(toggle).toHaveFocus();
    const home = screen.getByRole("link", { name: dict.nav.home });
    const contact = screen.getByRole("link", { name: dict.nav.contact });

    await user.tab();
    expect(home).toHaveFocus();
    await user.tab({ shift: true });
    expect(toggle).toHaveFocus();
    await user.tab({ shift: true });
    expect(contact).toHaveFocus();
    await user.tab();
    expect(toggle).toHaveFocus();

    // The collapsed services list is skipped; once expanded it is reachable.
    const about = screen.getByRole("link", { name: dict.nav.about });
    const disclosure = screen.getByRole("button", { name: dict.a11y.toggleServices });
    about.focus();
    await user.tab({ shift: true });
    expect(disclosure).toHaveFocus();
    await user.click(disclosure);
    about.focus();
    await user.tab({ shift: true });
    expect(document.activeElement?.closest("#servicesMenu")).not.toBeNull();
  });

  it("locks page scroll only while the menu is open", async () => {
    const { user, toggle, unmount } = setup();
    document.body.style.overflow = "auto";
    await user.click(toggle);
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(toggle);
    expect(document.body.style.overflow).toBe("auto");
    await user.click(toggle);
    unmount();
    expect(document.body.style.overflow).toBe("auto");
    document.body.style.overflow = "";
  });

  it("closes when a nav link is followed", async () => {
    const { dict, user, toggle } = setup();
    await user.click(toggle);
    await user.click(screen.getByRole("link", { name: dict.nav.about }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

describe("Header services menu", () => {
  it("lists every service and has a disclosure button", async () => {
    const { dict, user, container } = setup();
    for (const [id, title] of Object.entries(dict.serviceTitles)) {
      expect(screen.getByRole("link", { name: title })).toHaveAttribute("href", `#service-${id}`);
    }
    const disclosure = screen.getByRole("button", { name: dict.a11y.toggleServices });
    expect(disclosure).toHaveAttribute("aria-expanded", "false");
    await user.click(disclosure);
    expect(disclosure).toHaveAttribute("aria-expanded", "true");
    expect(container.querySelector(".hasMegaMenu")).toHaveClass("open");
  });

  it("dismisses the mega menu on Escape even while it is hovered or focused", async () => {
    const { dict, user, container } = setup();
    const item = container.querySelector(".hasMegaMenu")!;
    screen.getByRole("link", { name: dict.serviceTitles.cfo }).focus();
    await user.keyboard("{Escape}");
    expect(item).toHaveClass("dismissed");
  });

  it("returns focus to the Services link when Escape hides the mega menu", async () => {
    const { dict, user } = setup();
    screen.getByRole("link", { name: dict.serviceTitles.cfo }).focus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("link", { name: dict.nav.services })).toHaveFocus();
  });

  it("re-arms the mega menu once the pointer leaves", async () => {
    const { dict, user, container } = setup();
    const item = container.querySelector(".hasMegaMenu")!;
    await user.hover(screen.getByRole("link", { name: dict.nav.services }));
    await user.keyboard("{Escape}");
    expect(item).toHaveClass("dismissed");
    await user.unhover(item);
    expect(item).not.toHaveClass("dismissed");
  });
});

describe("Header scroll-spy", () => {
  it("marks the hero link current on the home page", () => {
    const { container } = setup();
    const current = container.querySelectorAll('[aria-current="location"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", "#top");
  });
});

describe("Header language switch", () => {
  it("links to each locale's canonical path and marks the current one", () => {
    setup("ru");
    const nav = screen.getByRole("navigation", { name: getDictionary("ru").a11y.languages });
    const links = Array.from(nav.querySelectorAll("a"));
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["GE", "/"],
      ["RU", "/ru"],
      ["EN", "/en"],
    ]);
    expect(links[1]).toHaveAttribute("aria-current", "page");
    expect(links[0]).not.toHaveAttribute("aria-current");
    expect(links.map((a) => a.getAttribute("title"))).toEqual(["ქართული", "Русский", "English"]);
  });

  it("opens messengers safely in a new tab", () => {
    const { container } = setup();
    const external = container.querySelectorAll('a[target="_blank"]');
    expect(external.length).toBe(2);
    external.forEach((a) => expect(a).toHaveAttribute("rel", "noopener noreferrer"));
  });
});

describe("Header landmarks and outline", () => {
  it.each(["ka", "en", "ru"] as const)("labels the main nav in %s", (locale) => {
    const { dict } = setup(locale);
    const nav = document.getElementById("mainNav");
    expect(nav).toHaveAccessibleName(dict.a11y.mainNav);
    expect(dict.a11y.mainNav).not.toBe("");
  });

  it("renders no heading inside the header", () => {
    const { container, dict } = setup();
    expect(container.querySelector("h1, h2, h3, h4, h5, h6")).toBeNull();
    expect(screen.getByText(dict.nav.ourServices).tagName).toBe("P");
  });
});
