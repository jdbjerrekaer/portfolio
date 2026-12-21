export interface WritingPost {
  title: string;
  url: string;
  summary: string;
  /** Small tile beside the title: a product logo, or a character or two from the article itself. */
  mark: { logo: string } | { text: string };
}

export interface WritingGroup {
  title: string;
  /** Set for groups not written in English. */
  lang?: "da";
  posts: WritingPost[];
}

export const writingGroups: WritingGroup[] = [
  {
    title: "Tracking and integrations",
    posts: [
      {
        title: "Adservice's Magento tracking extension has arrived!",
        url: "/writing/adservice/adservices-magento-tracking-extension-has-arrived/",
        summary: "How a Magento store reports its affiliate sales, and where to install it.",
        mark: { logo: "/images/writing/magento.png" },
      },
      {
        title: "Shopify app has arrived!",
        url: "/writing/adservice/new-shopify-plugin-update/",
        summary: "How sales and basket value get from a Shopify shop back to Adservice.",
        mark: { logo: "/images/writing/shopify.png" },
      },
      {
        title: "Updated Google Ads tool",
        url: "/writing/adservice/updated-google-ads-tool/",
        summary: "Three steps to connect Google Ads and feed conversions back as income.",
        mark: { logo: "/images/writing/google-ads.png" },
      },
    ],
  },
  {
    title: "Affiliate marketing, in Danish",
    lang: "da",
    posts: [
      {
        title: "Case MIOMIO: 16.000 unikke besøgende til MIOMIO’s webshop",
        url: "/writing/adservice/case-miomio-16000-unikke-besgende-til-miomios-webshop/",
        summary: "A webshop's first two months: 16,000+ visitors and 1,250 sales.",
        mark: { text: "16k" },
      },
      {
        title: "9 hurtige tricks til at optimere din webshop for at øge dine salg",
        url: "/writing/adservice/affiliate-marketing-en-win-win-situation/",
        summary: "How to pick a network, set incentives and choose affiliates.",
        mark: { text: "9" },
      },
      {
        title: "Vil du nå flere kunder?",
        url: "/writing/adservice/vil-du-n-flere-kunder-ge-din-eksponering-online-og-kun-betale-pr-salg/",
        summary: "Who uses affiliate marketing, and why paying per sale works beside Google Ads.",
        mark: { text: "?" },
      },
    ],
  },
];
