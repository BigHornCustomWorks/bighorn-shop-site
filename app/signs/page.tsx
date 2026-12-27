import type { Metadata } from "next";
import Link from "next/link";
import { PickupBanner } from "@/components/PickupBanner";
import { SignDesigns } from "@/components/SignDesigns";
import { SignShippingCalculator } from "@/components/SignShippingCalculator";
import { SignsCustom } from "@/components/SignsCustom";
import { PHONE_DISPLAY, PHONE_TEL, pageMeta } from "@/lib/seo";
import { readStore, signCategoryDoors } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  let image: string | undefined;
  try {
    const store = await readStore();
    image = (store.metalSigns.media || []).find((src) => src && !/\.(mp4|webm|mov)(\?|$)/i.test(src));
  } catch {
    /* default image */
  }
  return pageMeta({
    title: "Custom Metal Signs in Sheridan, WY | Big Horn Custom Works",
    description:
      "Shop custom CNC plasma-cut metal signs cut to order in Sheridan, WY. Pick a design, size and finish, then ship it or pick it up free at the shop.",
    path: "/signs",
    image: image || "/gallery/gallery-cta-hero.jpg",
    imageAlt: "CNC plasma-cut metal signs from Big Horn Custom Works",
  });
}

export default async function SignsPage() {
  const store = await readStore();
  const signs = store.metalSigns;
  const doors = signCategoryDoors(store);
  const pickupOn = store.site.pickupEnabled !== false;

  return (
    <div className="wrap">
      <p className="back-row">
        <Link className="back-link" href="/">
          ← Home
        </Link>
        <Link className="back-link" href="/physical">
          Physical
        </Link>
      </p>
      <p className="section-kicker">Metal signs</p>
      <h1>{signs.heading || "CNC plasma-cut metal signs"}</h1>
      <p className="lede">{signs.lede}</p>
      <PickupBanner enabled={pickupOn} label={store.site.pickupLabel} />
      {signs.note ? <p className="note">{signs.note}</p> : null}
      <section className="card business-signs" style={{ marginTop: 20 }}>
        <p className="section-kicker">For businesses</p>
        <h2>Business and storefront signs</h2>
        <p>
          Storefront, office, ranch gate and logo signs cut from steel in Sheridan. Send your logo or wording and the
          size, and you get a price and a proof before anything is cut.
        </p>
        <div className="hero-actions">
          <a className="btn btn-bronze" href={signs.visible ? "#sign-request" : "/services#request"}>
            Get a quote
          </a>
          <a className="btn" href={`tel:${PHONE_TEL}`}>
            Call {PHONE_DISPLAY}
          </a>
        </div>
      </section>

      <p>
        <a className="btn btn-ghost" href="#shipping-calculator">
          Sign shipping calculator ↓
        </a>
      </p>

      <section style={{ marginTop: 28 }}>
        <p className="section-kicker">Cut to order</p>
        <h2>Custom metal signs</h2>
        <p className="muted">
          Pick a category. Each sign is cut when you order it, in the size and finish listed. Local pickup in Sheridan
          has no shipping charge.
        </p>
        {doors.length ? (
          <div className="cat-doors">
            {doors.map((d) => (
              <Link key={d.slug} className="cat-door" href={`/signs/${d.slug}`}>
                <img className="bg" src={d.photo} alt={`${d.name} metal signs`} />
                <div className="shade" />
                <div className="content">
                  <span className="badge">
                    {d.count} {d.count === 1 ? "sign" : "signs"}
                  </span>
                  <h2>{d.name}</h2>
                  <span className="btn btn-bronze">Open {d.name} →</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card">
            <p className="muted">Nothing listed yet. Request a custom sign below.</p>
          </div>
        )}
      </section>

      <SignShippingCalculator
        pickupEnabled={pickupOn}
        pickupLabel={store.site.pickupLabel || "Local pickup — Sheridan, WY"}
      />

      <SignDesigns designs={signs.designs || []} />

      {signs.visible ? (
        <SignsCustom
          config={signs}
          pickupEnabled={pickupOn}
          pickupLabel={store.site.pickupLabel || "Local pickup — Sheridan, WY"}
        />
      ) : (
        <div className="card" style={{ marginTop: 20 }}>
          <p className="section-kicker">Coming soon</p>
          <h3>Custom requests are off</h3>
          <Link className="btn" href="/services#request">
            Request a quote
          </Link>
        </div>
      )}

      <p style={{ marginTop: 28 }}>
        <Link className="btn" href="/gallery">
          See signs in the gallery
        </Link>
      </p>
    </div>
  );
}
