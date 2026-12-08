"use client";
import { useEffect } from "react";
export function SiteInteractions() {
  useEffect(() => {
    const menu=document.querySelector<HTMLElement>(".mobile-nav");
    const menuButton=document.querySelector<HTMLButtonElement>(".menu-button");
    const themeButton=document.querySelector<HTMLButtonElement>(".theme-toggle");
    if(window.localStorage.getItem("koottraders-theme")==="light") document.body.classList.add("light");
    const toggleMenu=()=>{if(!menu||!menuButton)return;const open=menu.classList.toggle("menu-open");menuButton.setAttribute("aria-expanded",String(open));};
    const closeMenu=()=>{menu?.classList.remove("menu-open");menuButton?.setAttribute("aria-expanded","false");};
    const toggleTheme=()=>{document.body.classList.toggle("light");window.localStorage.setItem("koottraders-theme",document.body.classList.contains("light")?"light":"dark");};
    menuButton?.addEventListener("click",toggleMenu);menu?.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));themeButton?.addEventListener("click",toggleTheme);
    const targets=document.querySelectorAll<HTMLElement>("main section, .feature-card, .principles-grid article, .pricing-card");
    let revealObserver:IntersectionObserver|undefined;
    if("IntersectionObserver" in window){revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver?.unobserve(entry.target);}}),{threshold:.12});targets.forEach(element=>{element.classList.add("reveal");revealObserver?.observe(element);});}
    else targets.forEach(element=>element.classList.add("visible"));
    const navLinks=Array.from(document.querySelectorAll<HTMLAnchorElement>(".desktop-nav a"));
    const sections=Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    let navObserver:IntersectionObserver|undefined;
    if("IntersectionObserver" in window&&navLinks.length&&sections.length){navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")===`#${entry.target.id}`));}),{rootMargin:"-35% 0px -55%"});sections.forEach(section=>navObserver?.observe(section));}
    return ()=>{menuButton?.removeEventListener("click",toggleMenu);menu?.querySelectorAll("a").forEach(link=>link.removeEventListener("click",closeMenu));themeButton?.removeEventListener("click",toggleTheme);revealObserver?.disconnect();navObserver?.disconnect();};
  },[]);
  return null;
}
