/** Shared purchase details for every plan and e-book entry point. */
export const PURCHASES = {
  ebook: {
    price: 99,
    url: "https://rzp.io/rzp/MX0J38J",
    previewUrl: "https://ebook.gavranfarm.in",
  },
  monthly: { price: 99, url: "https://rzp.io/rzp/zVJKFZk" },
  yearly: { price: 799, url: "https://rzp.io/rzp/BAm70719", freeEbook: true },
} as const;
