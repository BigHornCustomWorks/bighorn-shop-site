import Link from "next/link";
import type { SiteCopy } from "@/lib/types";
import { repairStatusPublicUrl } from "@/lib/repair-status";
import { safeUrl } from "@/lib/sanitize";
import { GOOGLE_REVIEW_URL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/seo";

export function Footer({ site, uniqueVisitors = 0 }: { site: SiteCopy; uniqueVisitors?: number }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <strong>{site.legalName}</strong>
          <p className="legal">{site.footerNote}</p>
          <p className="legal">Visitors: {uniqueVisitors.toLocaleString("en-US")}</p>
          <p className="legal">
            <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
            {" · "}
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            {site.linkedinUrl ? (
              <>
                {" · "}
                <a href={safeUrl(site.linkedinUrl)} rel="noreferrer">
                  LinkedIn
                </a>
              </>
            ) : null}
          </p>
          <p className="legal">
            <a href={safeUrl(site.googleReviewUrl) || GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
              ★ Leave us a Google review
            </a>
          </p>
        </div>
        <div>
          {site.footerLinks.map((link) => {
            const href = repairStatusPublicUrl(link.url);
            if (!href) return null;
            const external = href.startsWith("http");
            return external ? (
              <p key={link.id}>
                <a href={href} rel="noreferrer">
                  {link.label}
                </a>
              </p>
            ) : (
              <p key={link.id}>
                <Link href={href}>{link.label}</Link>
              </p>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
