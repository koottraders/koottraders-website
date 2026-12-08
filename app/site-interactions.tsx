"use client";

import { useEffect } from "react";

export function SiteInteractions() {
  useEffect(() => {
    const menu = document.querySelector<HTMLElement>(".mobile-nav");
    const button = document.querySelector<HTMLButtonElement>(".menu-button");
    const themeButton = document.querySelector<HTMLButtonElement>(".theme-toggle");
    const savedTheme = window.localStorage.getItem("koottraders-theme");
    if (savedTheme === "light") document.body.classList.add("light");

    const toggleMenu = () => {
      if (!menu || !button) return;
      const open = menu.classList.toggle("menu-open");
      button.setAttribute("aria-expanded", String(open));
    };
    const closeMenu = () => {
      menu?.classList.remove("menu-open");
      button?.setAttribute("aria-expanded", "false");
    };
    const toggleTheme = () => {
      document.body.classList.toggle("light");
      window.localStorage.setItem("koottraders-theme", document.body.classList.contains("light") ? "light" : "dark");
    };
    button?.addEventListener("click", toggleMenu);
    menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    themeButton?.addEventListener("click", toggleTheme);
    return () => {
      button?.removeEventListener("click", toggleMenu);
      menu?.querySelectorAll("a").forEach((link) => link.removeEventListener("click", closeMenu));
      themeButton?.removeEventListener("click", toggleTheme);
    };
  }, []);
  return null;
}
