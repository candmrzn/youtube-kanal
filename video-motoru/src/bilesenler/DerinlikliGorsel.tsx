import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, useVideoConfig } from "remotion";
import { DERINLIK_ODAK, kaplama, type Parallax } from "../derinlik";
import type { Donusum } from "../hareket";

/*
 * Tek görsel + derinlik haritasıyla "2.5D" kamera hareketi.
 * Her ekran pikseli için kaynak piksel s, s + D(s) = p denkleminin sabit nokta yinelemesiyle bulunur;
 * D(s) = (o + (s − merkez)·dolly) · (derinlik(s) − odak) · kenarMaskesi(s).
 * Kenar maskesi görselin kâğıt çerçevesini yerinde tutar (çerçeve bükülmesin).
 */
const KOSE = `#version 300 es
in vec2 konum;
out vec2 ekran;
void main() {
  ekran = vec2(konum.x * 0.5 + 0.5, 0.5 - konum.y * 0.5); // y aşağı
  gl_Position = vec4(konum, 0.0, 1.0);
}`;

const PARCA = `#version 300 es
precision highp float;
in vec2 ekran;
out vec4 renk;
uniform sampler2D gorsel;
uniform sampler2D derinlik;
uniform vec2 kaplama;   // cover ölçeği
uniform vec2 merkez;    // görüntüde kadraj merkezi (0–1)
uniform float olcek;
uniform vec2 kayma;
uniform float dolly;
uniform float odak;

float maske(vec2 s) {
  float x = min(s.x, 1.0 - s.x);
  float y = min(s.y, 1.0 - s.y);
  return smoothstep(0.02, 0.07, x) * smoothstep(0.03, 0.10, y);
}

vec2 yerDegistir(vec2 s, vec2 m) {
  float d = texture(derinlik, s).r - odak;
  return (kayma + (s - m) * dolly) * d * maske(s);
}

void main() {
  vec2 e = merkez + (ekran - 0.5) / olcek;           // çerçeve (öğe) koordinatı
  vec2 p = 0.5 + (e - 0.5) * kaplama;                // görüntü UV'si
  vec2 m = 0.5 + (merkez - 0.5) * kaplama;           // dolly merkezi, görüntü UV'sinde
  vec2 s = p;
  for (int i = 0; i < 8; i++) s = p - yerDegistir(s, m);
  renk = texture(gorsel, clamp(s, 0.0, 1.0));
}`;

type Baglam = { gl: WebGL2RenderingContext; program: WebGLProgram; boyut: { en: number; boy: number } };

function derle(gl: WebGL2RenderingContext, tur: number, kaynak: string): WebGLShader {
  const sh = gl.createShader(tur)!;
  gl.shaderSource(sh, kaynak);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(`shader derlenemedi: ${gl.getShaderInfoLog(sh)}`);
  return sh;
}

function doku(gl: WebGL2RenderingContext, birim: number, img: HTMLImageElement, mipmap: boolean) {
  gl.activeTexture(gl.TEXTURE0 + birim);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
}

function yukle(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, hata) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => hata(new Error(`yüklenemedi: ${src}`));
    img.src = src;
  });
}

async function kur(tuval: HTMLCanvasElement, src: string, derinlikSrc: string): Promise<Baglam> {
  const [img, der] = await Promise.all([yukle(src), yukle(derinlikSrc)]);
  const gl = tuval.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error("WebGL2 yok — render'da --gl=angle gerekebilir");
  const program = gl.createProgram()!;
  gl.attachShader(program, derle(gl, gl.VERTEX_SHADER, KOSE));
  gl.attachShader(program, derle(gl, gl.FRAGMENT_SHADER, PARCA));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`program bağlanamadı: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const konum = gl.getAttribLocation(program, "konum");
  gl.enableVertexAttribArray(konum);
  gl.vertexAttribPointer(konum, 2, gl.FLOAT, false, 0, 0);

  doku(gl, 0, img, true);
  doku(gl, 1, der, false);
  gl.uniform1i(gl.getUniformLocation(program, "gorsel"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "derinlik"), 1);
  return { gl, program, boyut: { en: img.naturalWidth, boy: img.naturalHeight } };
}

export type DerinlikliGorselProps = {
  src: string;
  derinlikSrc: string;
  donusum: Donusum;
  parallax: Parallax;
  cerceve?: { en: number; boy: number }; // kapsayıcı kutu; verilmezse video boyutu
};

export const DerinlikliGorsel: React.FC<DerinlikliGorselProps> = ({ src, derinlikSrc, donusum: d, parallax: p, cerceve }) => {
  const video = useVideoConfig();
  const width = cerceve?.en ?? video.width;
  const height = cerceve?.boy ?? video.height;
  const tuval = useRef<HTMLCanvasElement>(null);
  const [baglam, setBaglam] = useState<Baglam | null>(null);
  const [tutamac] = useState(() => delayRender(`derinlik: ${src}`));
  const bitti = useRef(false);

  useEffect(() => {
    let iptal = false;
    kur(tuval.current!, src, derinlikSrc)
      .then((b) => !iptal && setBaglam(b))
      .catch((e) => cancelRender(e));
    return () => {
      iptal = true;
    };
  }, [src, derinlikSrc]);

  useLayoutEffect(() => {
    if (!baglam) return;
    const { gl, program, boyut } = baglam;
    const u = (ad: string) => gl.getUniformLocation(program, ad);
    const k = kaplama(boyut.en, boyut.boy, gl.canvas.width, gl.canvas.height);
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.uniform2f(u("kaplama"), k.sx, k.sy);
    gl.uniform2f(u("merkez"), d.x, d.y);
    gl.uniform1f(u("olcek"), d.olcek);
    gl.uniform2f(u("kayma"), p.ox, p.oy);
    gl.uniform1f(u("dolly"), p.dolly);
    gl.uniform1f(u("odak"), DERINLIK_ODAK);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!bitti.current) {
      bitti.current = true;
      continueRender(tutamac);
    }
  }, [baglam, d.x, d.y, d.olcek, p.ox, p.oy, p.dolly, tutamac]);

  return (
    <AbsoluteFill>
      <canvas ref={tuval} width={width} height={height} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
