import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const BASLIK_FONT = "Zilla Slab";
export const DAKTILO_FONT = "Courier Prime";

let yuklendi = false;
export function fontlariYukle() {
  if (yuklendi) return;
  yuklendi = true;
  loadFont({ family: BASLIK_FONT, url: staticFile("fonts/ZillaSlab-Bold.woff2"), weight: "700" });
  loadFont({ family: DAKTILO_FONT, url: staticFile("fonts/CourierPrime-Regular.woff2"), weight: "400" });
  loadFont({ family: DAKTILO_FONT, url: staticFile("fonts/CourierPrime-Bold.woff2"), weight: "700" });
}
