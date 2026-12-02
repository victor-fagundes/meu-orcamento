import localFont from "next/font/local";

/** Manrope, a fonte da identidade (D-14). */
export const manrope = localFont({
  src: "../../packages/design-system/fonts/Manrope-VariableFont_wght.ttf",
  weight: "200 800",
  display: "swap",
  variable: "--font-manrope",
});
