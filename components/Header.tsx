"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { safeUrl } from "@/lib/sanitize";
import { useCart } from "./CartProvider";
import { GOOGLE_REVIEW_URL, PHONE_DISPLAY, PHONE_TEL, SERVICE_PAGES } from "@/lib/seo";
import type { SiteCopy } from "@/lib/types";

export function Header({ site }: { site: SiteCopy }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const isHome = (usePathname() || "/") === "/";
  const reviewUrl = safeUrl(site.googleReviewUrl) || GOOGLE_REVIEW_URL;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <img src={site.logoUrl || "/logo.png"} alt={`${site.companyName} logo`} width={64} height={64} />
          <span>
            <span className="brand-name">{site.companyName}</span>
            <span className="brand-sub">{site.location}</span>
          </span>
        </Link>
        <div className="header-actions">
          <a
            className="header-call"
            href={`tel:${PHONE_TEL}`}
            aria-label={`Call Big Horn Custom Works at ${PHONE_DISPLAY}`}
            onClick={() => setOpen(false)}
          >
            <span aria-hidden="true">☎</span> <span className="header-call-number">{PHONE_DISPLAY}</span>
            <span className="header-call-short">Call</span>
          </a>
          {isHome ? (
            <a
              className="header-review"
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Leave a Google review for Big Horn Custom Works"
              aria-label="Leave us a review on Google (opens in a new tab)"
              onClick={() => setOpen(false)}
            >
              <span aria-hidden="true">★</span> Leave us a review
            </a>
          ) : null}
          <button className="nav-toggle" type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            Menu
          </button>
        </div>
        <nav className={open ? "nav open" : "nav"} onClick={() => setOpen(false)}>
          <Link href="/signs">Signs</Link>
          <Link href="/physical">Physical</Link>
          <Link href="/digital">Digital</Link>
          <span className="nav-group">
            <Link href="/services">Services</Link>
            <span className="nav-sub">
              {SERVICE_PAGES.map((s) => (
                <Link key={s.slug} href={`/services/${s.slug}`}>
                  {s.nav}
                </Link>
              ))}
            </span>
          </span>
          <Link href="/gallery">Gallery</Link>
          <Link href="/custom">Custom</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/cart">
            Cart{count > 0 ? <span className="cart-count">{count}</span> : null}
          </Link>
        </nav>
      </div>
    </header>
  );
}
