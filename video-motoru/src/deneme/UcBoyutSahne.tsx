/*
 * DENEME (spike): Three.js ile tek görselden "klip".
 * - Görsel, derinlik haritasıyla yer değiştirilmiş yoğun bir 3B yüzeye kaplanır; kamera içinde süzülür.
 * - Fener ışığı titrer ve çevresini sıcak renkle aydınlatır.
 * - Kar taneleri kamera ile görsel arasındaki 3B hacimde düşer (yakınlar büyük ve hızlı).
 * Her kare yalnızca kare numarasından hesaplanır (render deterministik).
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";

export type UcBoyutSahneProps = {
  src: string;
  derinlikSrc: string;
  fener?: { x: number; y: number }; // görüntü koordinatı 0–1 (sol üst köken)
  kar?: number; // tane sayısı
};

const DERINLIK_GUCU = 0.32; // yakın/uzak arasındaki z farkı (yüzey yüksekliği 2 birim)
const TASMA = 1.08; // kamera kenarı görmesin diye yüzey büyütmesi

const YUZEY_KOSE = /* glsl */ `
uniform sampler2D derinlik;
uniform float guc;
varying vec2 vUv;
void main() {
  vUv = uv;
  float d = texture2D(derinlik, uv).r;
  vec3 p = position + vec3(0.0, 0.0, (d - 0.5) * guc);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const YUZEY_PARCA = /* glsl */ `
uniform sampler2D gorsel;
uniform vec2 fener;
uniform float titreme;
uniform float oran;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(gorsel, vUv).rgb;
  vec2 fark = (vUv - fener) * vec2(oran, 1.0);
  float r2 = dot(fark, fark);
  float hale = exp(-r2 / 0.045);      // geniş aydınlatma
  float cekirdek = exp(-r2 / 0.004);  // alevin hemen çevresi
  vec3 sicak = vec3(1.0, 0.64, 0.30);
  c *= 0.93 + 0.07 * titreme;                          // ortam ışığı hafifçe nefes alır
  c += c * sicak * hale * 0.55 * titreme;              // yüzeyleri ısıt
  c += sicak * cekirdek * 0.22 * titreme;              // parıltı
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const KAR_KOSE = /* glsl */ `
attribute float boyut;
attribute float faz;
uniform float zaman;
uniform float yukseklik;
uniform float olcek;
varying float vSaydam;
void main() {
  vec3 p = position;
  float hiz = 0.10 + 0.10 * boyut;
  p.y = mod(p.y - zaman * hiz + yukseklik * 0.5, yukseklik) - yukseklik * 0.5;
  p.x += sin(zaman * (0.6 + faz) + faz * 6.28) * 0.03 * (0.5 + boyut);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = olcek * (0.6 + boyut * 1.6) / -mv.z;
  vSaydam = 0.45 + 0.4 * faz;
  gl_Position = projectionMatrix * mv;
}`;

const KAR_PARCA = /* glsl */ `
varying float vSaydam;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.25, r) * vSaydam;
  gl_FragColor = vec4(0.93, 0.95, 1.0, a);
  #include <colorspace_fragment>
}`;

function rastgele(tohum: number) {
  let s = tohum >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function dokuYukle(src: string): Promise<THREE.Texture> {
  return new Promise((ok, hata) => new THREE.TextureLoader().load(src, ok, undefined, () => hata(new Error(`yüklenemedi: ${src}`))));
}

type Kurulum = {
  renderer: THREE.WebGLRenderer;
  sahne: THREE.Scene;
  kamera: THREE.PerspectiveCamera;
  yuzey: THREE.ShaderMaterial;
  kar: THREE.ShaderMaterial;
  mesafe: number;
};

async function kur(tuval: HTMLCanvasElement, p: UcBoyutSahneProps, en: number, boy: number): Promise<Kurulum> {
  const [gorsel, derinlik] = await Promise.all([dokuYukle(p.src), dokuYukle(p.derinlikSrc)]);
  gorsel.colorSpace = THREE.SRGBColorSpace;
  gorsel.anisotropy = 8;
  const resim = gorsel.image as HTMLImageElement;
  const oran = resim.width / resim.height;

  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(en, boy, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color("#000");
  const fov = 30;
  const kamera = new THREE.PerspectiveCamera(fov, en / boy, 0.05, 50);
  // yüzey yüksekliği 2 birim; kamera, yüksekliği tam görecek mesafede (TASMA payı yüzeyde)
  const mesafe = 1 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const yh = 2 * TASMA * Math.max(1, en / boy / oran);

  const yuzey = new THREE.ShaderMaterial({
    vertexShader: YUZEY_KOSE,
    fragmentShader: YUZEY_PARCA,
    uniforms: {
      gorsel: { value: gorsel },
      derinlik: { value: derinlik },
      guc: { value: DERINLIK_GUCU },
      fener: { value: new THREE.Vector2(p.fener?.x ?? -9, 1 - (p.fener?.y ?? -9)) },
      titreme: { value: 1 },
      oran: { value: oran },
    },
  });
  sahne.add(new THREE.Mesh(new THREE.PlaneGeometry(yh * oran, yh, 480, 270), yuzey));

  // kar: kameranın önünden yüzeyin biraz önüne kadar
  const n = p.kar ?? 0;
  const r = rastgele(41);
  const konum = new Float32Array(n * 3);
  const boyut = new Float32Array(n);
  const faz = new Float32Array(n);
  const yukseklik = 3;
  for (let i = 0; i < n; i++) {
    const z = 0.15 + r() * (mesafe - 0.6); // yüzeyin önü → kameraya yakın
    const gen = (mesafe - z) * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (en / boy) * 1.3;
    konum.set([(r() * 2 - 1) * gen, (r() - 0.5) * yukseklik, z], i * 3);
    boyut[i] = r();
    faz[i] = r();
  }
  const kg = new THREE.BufferGeometry();
  kg.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  kg.setAttribute("boyut", new THREE.BufferAttribute(boyut, 1));
  kg.setAttribute("faz", new THREE.BufferAttribute(faz, 1));
  const kar = new THREE.ShaderMaterial({
    vertexShader: KAR_KOSE,
    fragmentShader: KAR_PARCA,
    transparent: true,
    depthWrite: false,
    uniforms: { zaman: { value: 0 }, yukseklik: { value: yukseklik }, olcek: { value: boy * 0.012 } },
  });
  sahne.add(new THREE.Points(kg, kar));

  return { renderer, sahne, kamera, yuzey, kar, mesafe };
}

const yumusat = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));

/** Fener alevi: birkaç frekansın toplamı, ~0.8–1.15 arası. */
export function titreme(t: number): number {
  return 1 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 17.3 + 1.1) + 0.035 * Math.sin(t * 31.7 + 2.3) + 0.02 * Math.sin(t * 53.9);
}

export const UcBoyutSahne: React.FC<UcBoyutSahneProps> = (p) => {
  const f = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const tuval = useRef<HTMLCanvasElement>(null);
  const [k, setK] = useState<Kurulum | null>(null);
  const [tutamac] = useState(() => delayRender("three: kurulum"));
  const ilk = useRef(true);

  useEffect(() => {
    let iptal = false;
    kur(tuval.current!, p, width, height)
      .then((x) => !iptal && setK(x))
      .catch((e) => cancelRender(e));
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.src, p.derinlikSrc]);

  useLayoutEffect(() => {
    if (!k) return;
    const t = f / fps;
    const e = yumusat(f / Math.max(1, durationInFrames - 1));
    // kamera: yavaşça ileri süzülür ve hafifçe sola döner; bakış yüzeyin ortasında
    k.kamera.position.set(0.04 - 0.08 * e, 0.01 - 0.02 * e, k.mesafe * (1 - 0.07 * e));
    k.kamera.lookAt(0, 0, 0);
    k.yuzey.uniforms.titreme.value = titreme(t);
    k.kar.uniforms.zaman.value = t;
    k.renderer.render(k.sahne, k.kamera);
    if (ilk.current) {
      ilk.current = false;
      continueRender(tutamac);
    }
  }, [k, f, fps, durationInFrames, tutamac]);

  return (
    <AbsoluteFill>
      <canvas ref={tuval} width={width} height={height} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
