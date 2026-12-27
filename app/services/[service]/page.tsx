import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta, SERVICE_PAGES, type ServicePage } from "@/lib/seo";

// Rendered per request like the rest of the site (header/footer copy comes from the store).
// Only the four slugs in SERVICE_PAGES exist; anything else is a real 404.
export const dynamic = "force-dynamic";

function find(slug: string): ServicePage | undefined {
  return SERVICE_PAGES.find((s) => s.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const { service } = await params;
  const page = find(service);
  if (!page) return {};
  return pageMeta({ title: page.title, description: page.description, path: `/services/${page.slug}` });
}

type ServiceCopy = { intro: string; make: string; equipment: string; how: string; pickup: string };

// Copy for each service page. Keep "Sheridan, Wyoming" in the intro where it reads well.
const COPY: Record<string, ServiceCopy> = {
  "metal-signs": {
    intro:
      "Custom steel signs cut on a CNC plasma table in Sheridan, Wyoming, for ranches, cabins, homes and local businesses.",
    make:
      "Ranch and gate signs, cabin and home décor, business and storefront signs, house numbers and holiday pieces. Send your own design, or start from one of the ready-made designs in the shop.",
    equipment:
      "A Langmuir CNC plasma table with a Hypertherm Powermax 45XP. Signs up to 24 by 30 inches are cut in one piece, and larger signs are quoted in sections. Finishes are bare steel, painted, rust look or powder coat.",
    how:
      "Send the wording, the size and a photo, logo or sketch through the quote form. You get a price and a proof to approve before anything is cut.",
    pickup:
      "Pick up free in Sheridan by appointment, or have it shipped flat and boxed. The shipping cost shows before you pay.",
  },
  "welding-fabrication": {
    intro:
      "Welding, metal fabrication and repair in Sheridan, Wyoming, for brackets, mounts, replacement parts and one-off builds.",
    make:
      "Brackets and mounts, repairs to broken metal parts, heavy-duty pieces like steel floor register covers, and one-off builds made to your measurements.",
    equipment:
      "Welding, plasma cutting and a manual mill and lathe in the same shop, so a part can be cut, machined and welded in one place. Ask if you're not sure a job is a fit.",
    how: "Send photos, measurements or a drawing with the quote form. You get a price before any work starts.",
    pickup: "Pick up in Sheridan by appointment. Smaller parts can ship, and larger pieces are worked out with you.",
  },
  "3d-printing": {
    intro: "Functional 3D-printed parts, prototypes and replacement pieces, printed in Sheridan, Wyoming.",
    make: "Replacement parts that are no longer sold, prototypes, and small runs of parts.",
    equipment:
      "The material is matched to how the part is used. Send the measurements and you'll hear back on whether it fits the printer.",
    how:
      "Send a photo, the measurements or a 3D file (STL) with the quote form. You get a price before anything is printed.",
    pickup: "Pick up in Sheridan by appointment, or have it shipped.",
  },
  "machined-parts": {
    intro:
      "Mill and lathe parts made in Sheridan, Wyoming, including replacement parts that are no longer made and small runs.",
    make: "Replacement parts, spacers, adapters and accessories. Ready-made mill accessories are in the shop.",
    equipment:
      "A manual mill and lathe. Tell me the material and how close the fit needs to be, and you'll hear back on whether it's a fit.",
    how: "Send photos, measurements or a drawing with the quote form. You get a price before any work starts.",
    pickup: "Pick up in Sheridan by appointment, or have it shipped.",
  },
};

const RELATED: Record<string, { href: string; label: string }> = {
  "welding-fabrication": { href: "/gallery", label: "See finished work" },
  "metal-signs": { href: "/signs", label: "Shop metal signs" },
  "3d-printing": { href: "/physical", label: "Shop printed parts" },
  "machined-parts": { href: "/physical/mill-accessories", label: "Shop mill parts" },
};

export default async function ServiceDetailPage({ params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  const page = find(service);
  if (!page) notFound();
  const related = RELATED[page.slug];
  const copy = COPY[page.slug];

  return (
    <div className="wrap">
      <p className="back-row">
        <Link className="back-link" href="/services">
          ← Services
        </Link>
      </p>
      <p className="section-kicker">Services</p>
      <h1>{page.h1}</h1>
      <p className="lede">{copy?.intro || page.description}</p>
      <div className="hero-actions">
        <Link className="btn btn-bronze" href="/services#request">
          Request a quote
        </Link>
        {related ? (
          <Link className="btn" href={related.href}>
            {related.label}
          </Link>
        ) : null}
      </div>

      {copy ? (
        <div className="service-list">
          <article>
            <h2>What we make</h2>
            <p>{copy.make}</p>
          </article>
          <article>
            <h2>Equipment &amp; capabilities</h2>
            <p>{copy.equipment}</p>
          </article>
          <article>
            <h2>How a job works</h2>
            <p>{copy.how}</p>
          </article>
          <article>
            <h2>Pickup &amp; shipping</h2>
            <p>{copy.pickup}</p>
          </article>
        </div>
      ) : null}
    </div>
  );
}
