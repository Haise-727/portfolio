import localFont from "next/font/local";

export const mona = localFont({
  src: "./fonts/mona.woff2",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  variable: "--font",
  display: "swap",
});
