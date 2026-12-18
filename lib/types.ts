export type ProductVariant = {
  id: string;
  name: string;
  /** 0 = use the product’s base price. */
  priceCents: number;
  /** null = don't show a count. 0 = made to order. Above 0 = ready. */
  onHand: number | null;
};

export type ProductKind = "physical" | "digital" | "sign";

export type SignUnit = "sqft" | "sqin";

export type SignFinish = {
  id: string;
  name: string;
  /** Extra cents. `per_sqft` is per square foot of finished sign; `flat` is a one-time add-on. */
  extraCents: number;
  extraKind: "per_sqft" | "flat";
  note: string;
  visible: boolean;
};

/** One size of a ready-to-cut design. The price is whatever Clint typed. */
export type SignDesignSize = {
  id: string;
  /** Optional name. The shop uses the inches when this is blank. */
  label: string;
  widthIn: number;
  heightIn: number;
  /**
   * His price for this finished size. 0 means not for sale.
   * Checkout reads this from the store. The browser cannot replace it.
   */
  priceCents: number;
};

/** Artwork he already has ready to cut, sold in the sizes he priced. */
export type SignDesign = {
  id: string;
  name: string;
  image: string;
  /** Optional group heading on the Signs page, such as "Wildlife" or "Ranch". */
  category?: string;
  sizes: SignDesignSize[];
};

/** Shop-wide metal-sign estimator. Rate is set in Master Control; size is entered by the customer. */
export type MetalSignsConfig = {
  visible: boolean;
  heading: string;
  lede: string;
  note: string;
  unit: SignUnit;
  /** Cents charged per square foot or per square inch, matching `unit`. */
  rateCents: number;
  /** Floor for a finished sign. 0 means no minimum. */
  minCents: number;
  minWidthIn: number;
  minHeightIn: number;
  maxWidthIn: number;
  maxHeightIn: number;
  /**
   * Legacy flat postage. Used only when base and per-sq-ft shipping are both 0.
   * 0 then falls through to the shop-wide shipping options.
   */
  shippingCents: number;
  /** Minimum postage for a custom-size sign. */
  shippingBaseCents: number;
  /** Extra postage per square foot of finished sign. */
  shippingPerSqFtCents: number;
  /** 0 = no cap. */
  shippingMaxCents: number;
  finishes: SignFinish[];
  media: string[];
  /** Priced artwork customers can order. Separate from the quote-only sample photos. */
  designs: SignDesign[];
  pack: SignPackConfig;
};

/** How a custom sign is packed and weighed for live carrier rates. */
export type SignPackConfig = {
  material: "steel" | "aluminum";
  /** lb per cubic inch. Defaults: steel 0.284, aluminum 0.0975. */
  steelDensityLbPerIn3: number;
  aluminumDensityLbPerIn3: number;
  /** Thicknesses offered in the admin picker, in inches. */
  thicknessOptionsIn: number[];
  thicknessIn: number;
  /** Flat pack = sign size plus this margin on every side. */
  marginIn: number;
  /** Flat pack depth. */
  depthIn: number;
  /** Corrugated board weight per square foot, counted on both faces of the pack. */
  cardboardOzPerSqFt: number;
  /** Tape, corner guards, filler. */
  allowanceOz: number;
};

export type ShopCategory = {
  id: string;
  name: string;
  /** Picture on the Signs page door. Empty until you upload one. */
  image: string;
  sortOrder: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Shop item code. Originals are numbers (221). Clones add a letter (221b). */
  sku: string;
  priceCents: number;
  description: string;
  media: string[];
  /** Picture for the group card (228, 228b, 228c). Faces keep their own photos. */
  groupCover: string;
  photos: string[];
  videos: string[];
  category: string;
  kind: ProductKind;
  digitalNote: string;
  /** HTTPS zip links emailed to the buyer after payment. Never shown on the public product page. */
  digitalFileUrls: string[];
  variants: ProductVariant[];
  variantNote: string;
  visible: boolean;
  /**
   * Premade pieces on hand. null = don't show a count.
   * 0 = made to order (still for sale). Above 0 = ready to ship.
   */
  onHand: number | null;
  sortOrder: number;
  stripeProductId: string;
  stripePriceId: string;
  stripePriceCents: number;
  /** tax_behavior baked into the Stripe price. Prices without it break Stripe Tax. */
  stripeTaxBehavior: string;
  /** What it costs to ship this item. 0 means fall back to the shop-wide rates. */
  shippingCents: number;
  /**
   * Live carrier rates. weightOz is the item alone (no box), always stored in
   * ounces; weightUnit only remembers how Clint prefers to type it. The box
   * comes from a package preset in Settings unless all three override
   * dimensions are filled in, in which case boxWeightOz is that box's empty
   * weight. 0 item weight or no box = "not measured" → flat shipping.
   */
  weightOz: number;
  weightUnit: "oz" | "lb";
  packagePresetId: string;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  boxWeightOz: number;
  /** Shown instead of currency when set (e.g. From $49/mo, Coming soon). */
  priceLabel: string;
  /** If set, product is a link-out (no cart) — CTA goes here. */
  externalUrl: string;
};

/**
 * A price Clint sends to one customer. The public pay page needs `token`.
 * The goods price and the packed box stay on this record; the browser cannot replace them.
 */
export type PaymentQuote = {
  id: string;
  token: string;
  name: string;
  email: string;
  /** Stripe line name and the pay-page heading. */
  title: string;
  detail: string;
  amountCents: number;
  /**
   * ship: customer picks a live rate or Sheridan pickup.
   * pickup: Clint already locked this link to free Sheridan pickup.
   * Missing on older links, which stay shippable.
   */
  fulfillment?: "ship" | "pickup";
  /** Packed weight in ounces, box included. 0 when fulfillment is pickup. */
  weightOz: number;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  status: "open" | "paid" | "void";
  createdAt: string;
  /** ISO time the pay-link email went out. Empty when the send failed. */
  emailedAt: string;
  paidAt: string;
  paidSessionId: string;
  /** ISO time this link was archived out of the inbox. Empty while it is in the inbox. */
  archivedAt?: string;
};

export type Quote = {
  id: string;
  name: string;
  email: string;
  phone: string;
  need: string;
  photoUrl: string;
  createdAt: string;
  read: boolean;
  emailed: boolean;
  kind: "general" | "sign";
  widthIn: number;
  heightIn: number;
  finishName: string;
  fulfillment: string;
  estimateLabel: string;
  sampleUrl: string;
  /** Services form. Empty on older quote requests. */
  serviceType?: string;
  fitNotes?: string;
  approxSize?: string;
  preferredContact?: string;
  photoUrls?: string[];
  /** ISO time this request was archived out of the inbox. Empty while it is in the inbox. */
  archivedAt?: string;
};

export type ShippingOption = {
  id: string;
  /** Shown to the customer on the Stripe payment page, e.g. "USPS Priority Mail". */
  label: string;
  amountCents: number;
  /** Business-day delivery estimate. 0 on either field hides the estimate. */
  minDays: number;
  maxDays: number;
};

export type FooterLink = {
  id: string;
  label: string;
  url: string;
};

export type SiteCopy = {
  companyName: string;
  legalName: string;
  taglineLine1: string;
  taglineLine2: string;
  taglineLine3: string;
  whoWeAre: string;
  whatWeMake: string;
  aboutBody: string;
  contactEmail: string;
  linkedinUrl: string;
  location: string;
  shippingNote: string;
  /** Legacy flat rate. Kept so old stores migrate into shippingOptions. */
  shippingCents: number;
  shippingOptions: ShippingOption[];
  /** Name shown for shipping when the price comes from the items themselves. */
  perItemShippingLabel: string;
  /** Offer $0 local pickup on Stripe next to paid shipping. */
  pickupEnabled: boolean;
  pickupLabel: string;
  repairStatusLabel: string;
  repairStatusLine: string;
  repairStatusUrl: string;
  logoUrl: string;
  heroUrl: string;
  heroVideoUrl: string;
  footerNote: string;
  footerLinks: FooterLink[];
  shopFloorNotes: string;
  /** Public Google review URL for the shop. Order history uses it when Clint sends a review request. */
  googleReviewUrl: string;
  /** Public Google review URL for Repair Status. Sent only when Clint clicks that button. */
  repairReviewUrl: string;
};

/** A postal address for carrier rates and labels. Empty strings when unknown. */
export type ShipAddress = {
  name: string;
  company: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  email: string;
};

/** A reusable shipping box. */
export type PackagePreset = {
  id: string;
  name: string;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  emptyWeightOz: number;
};

export type ShopSettings = {
  stripeSecretKey: string;
  stripeMode: "test" | "live";
  /** Which Stripe mode the cached stripeProductId / stripePriceId values belong to. */
  catalogMode: "test" | "live" | "";
  /** Only turn on once Stripe Tax is activated in the Stripe Dashboard. */
  taxEnabled: boolean;
  /**
   * How per-item shipping costs combine on a multi-item order.
   * "highest" charges the dearest item only, on the assumption things ship
   * together. "sum" charges every item, for goods that need their own box.
   */
  shippingCombine: "highest" | "sum";
  /**
   * Business ship-from address for live rates and labels. Blank fields fall
   * back to the SHIP_FROM_* env vars. Never a home address.
   */
  shipFrom: ShipAddress;
  packagePresets: PackagePreset[];
  /** Added once per parcel for tape, filler, inserts. Ounces. */
  packagingAllowanceOz: number;
};

export type DayStat = {
  date: string;
  pageViews: number;
  uniqueVisitors: number;
};

export type TrafficSources = {
  facebook: number;
  instagram: number;
  google: number;
  direct: number;
  other: number;
};

export type ShopStats = {
  pageViews: number;
  uniqueVisitors: number;
  days: DayStat[];
  sources: TrafficSources;
};

export type ShopOrder = {
  id: string;
  createdAt: string;
  email: string;
  name: string;
  /** Customer phone from Stripe Checkout. Also copied onto shipTo.phone when there is an address. */
  phone?: string;
  /** True when the customer chose Yes on the checkout text opt-in. Missing on older orders. */
  smsOptIn?: boolean;
  /** ISO time the owner sent the Big Horn Custom Works review request. Empty until then. */
  reviewRequestedAt?: string;
  /** ISO time the owner sent the Repair Status review request. Empty until then. */
  repairReviewRequestedAt?: string;
  amountCents: number;
  items: string;
  address: string;
  sessionId: string;
  /** Which shipping service the customer paid for, so the right label gets bought. */
  shippingLabel: string;
  /** "pickup", "ship", or "digital". Empty on orders from before the cart choice existed. */
  fulfillment: string;
  shippingCents: number;
  taxCents: number;
  trackingCarrier: string;
  trackingNumber: string;
  shippedAt: string;
  /** Whether the customer was successfully emailed the tracking number. */
  customerNotified: boolean;
  emailed: boolean;
  read: boolean;
  /** Stripe payment_status at checkout completion ("paid", "unpaid", …). "" on older orders. */
  paymentStatus: string;
  /** Structured copy of the Stripe shipping address, for buying the label. */
  shipTo: ShipAddress;
  /** Shippo rate the customer paid for. Empty when flat shipping or pickup was used. */
  rateId: string;
  rateShipmentId: string;
  rateCarrier: string;
  rateService: string;
  rateServiceToken: string;
  rateCents: number;
  /** Rate a re-rate quoted (awaiting confirm) or the rate the label was bought on. */
  labelRateId: string;
  /** "" | "buying" | "bought" | "error" */
  labelStatus: string;
  labelStartedAt: string;
  labelError: string;
  labelUrl: string;
  labelTrackingUrl: string;
  labelCarrier: string;
  labelService: string;
  labelCents: number;
  labelBoughtAt: string;
  /** Digital product slugs on this order. Empty on physical orders and orders from before download email. */
  digitalSlugs?: string[];
  /** True after the buyer was emailed the download links. A retry must not send those links again. */
  digitalEmailed?: boolean;
  /** Empty when the download email succeeded or was not needed. "sending" while a send is in flight. */
  digitalEmailError?: string;
  /** True when this order also has a physical or sign item. */
  includesShippedGoods?: boolean;
  /** ISO time the owner emailed this customer a shop receipt. Empty until then. */
  receiptEmailedAt?: string;
  /** ISO time this order was archived out of the inbox. Empty while it is in the inbox. */
  archivedAt?: string;
};


export type GalleryPhoto = {
  id: string;
  src: string;
  caption: string;
  alt: string;
  simulated?: boolean;
};

export type GallerySection = {
  id: string;
  title: string;
  subtitle: string;
  visible: boolean;
  sortOrder: number;
  photos: GalleryPhoto[];
};

export type ShopStore = {
  products: Product[];
  categories: ShopCategory[];
  quotes: Quote[];
  /** Prices Clint emailed as a pay link. Absent on stores saved before that feature. */
  paymentQuotes: PaymentQuote[];
  orders: ShopOrder[];
  site: SiteCopy;
  gallery: GallerySection[];
  metalSigns: MetalSignsConfig;
  settings: ShopSettings;
  stats: ShopStats;
  updatedAt: string;
};
