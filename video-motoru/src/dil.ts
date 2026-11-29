import { createContext, useContext } from "react";
import type { Dil } from "./sema";

const YEREL: Record<Dil, string> = { en: "en", tr: "tr" };

export const buyukHarf = (metin: string, dil: Dil): string => metin.toLocaleUpperCase(YEREL[dil]);

/** Kapakta bir kelimenin vurgu kelimesi olup olmadığı (noktalama yok sayılır, Türkçe harfler korunur). */
export function vurguMu(kelime: string, vurgu: string, dil: Dil): boolean {
  const sade = (m: string) => buyukHarf(m, dil).replace(/[^\p{L}\p{N}'.]/gu, "").replace(/[.]+$/, "");
  return sade(kelime) === sade(vurgu);
}

export const DilBaglami = createContext<Dil>("en");
export const useDil = () => useContext(DilBaglami);
