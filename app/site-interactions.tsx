"use client";
import { useEffect } from "react";
export function SiteInteractions() {
  useEffect(() => {
    const targets=document.querySelectorAll<HTMLElement>("main section, .feature-card, .principles-grid article, .pricing-card");
    let revealObserver:IntersectionObserver|undefined;
    if("IntersectionObserver" in window){revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver?.unobserve(entry.target);}}),{threshold:.12});targets.forEach(element=>{element.classList.add("reveal");revealObserver?.observe(element);});}
    else targets.forEach(element=>element.classList.add("visible"));
    const navLinks=Array.from(document.querySelectorAll<HTMLAnchorElement>(".desktop-nav a"));
    const sections=Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    let navObserver:IntersectionObserver|undefined;
    if("IntersectionObserver" in window&&navLinks.length&&sections.length){navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")===`#${entry.target.id}`));}),{rootMargin:"-35% 0px -55%"});sections.forEach(section=>navObserver?.observe(section));}
    return ()=>{revealObserver?.disconnect();navObserver?.disconnect();};
  },[]);
  return null;
}
