import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { ReactElement, ReactNode } from "react";

// 링크 미리보기 이미지 공통 틀 (opengraph-image.tsx에서 사용)
// portfolio(sid12g.dev)의 공유 이미지와 같은 틀에, 블로그(라이트 테마)의 색·글꼴을 그대로 옮김

// 1.91:1, Open Graph·X·카카오톡·슬랙·디스코드 공통 권장 크기
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

// global.css 라이트 테마와 같은 값
export const ogColors = {
  background: "#f7f7f7",
  primary: "#161616",
  secondary: "#555555",
  tertiary: "#8b8b8b",
  line: "rgba(22, 22, 22, 0.1)",
  surface: "rgba(22, 22, 22, 0.04)",
  surfaceStrong: "rgba(22, 22, 22, 0.06)",
};

const sans = "Pretendard";
// JetBrains Mono에 없는 한글은 Pretendard로 표시 (사이트의 --font-mono와 같은 순서)
const mono = "JetBrains Mono, Pretendard";
export const ogFonts = { sans, mono };

const PADDING_X = 72;
const PADDING_Y = 60;
/** 좌우 여백을 뺀 본문 너비 */
export const OG_CONTENT_WIDTH = ogSize.width - PADDING_X * 2;

// Satori는 woff2와 가변 글꼴을 읽지 못해, 사이트 글꼴에서 굵기별 정적 TTF를 따로 만들어 둠
// (Pretendard는 라틴 + KS X 1001 완성형 한글 2,350자, JetBrains Mono는 라틴만. portfolio와 같은 파일)
const fontDir = path.join(process.cwd(), "src/app/fonts/og");
const fontFiles = [
  { name: "Pretendard", file: "Pretendard-Medium.subset.ttf", weight: 500 },
  { name: "Pretendard", file: "Pretendard-SemiBold.subset.ttf", weight: 600 },
  { name: "JetBrains Mono", file: "JetBrainsMono-Medium.subset.ttf", weight: 500 },
  { name: "JetBrains Mono", file: "JetBrainsMono-SemiBold.subset.ttf", weight: 600 },
] as const;

let fontsPromise: ReturnType<typeof readFonts> | undefined;

function readFonts() {
  return Promise.all(
    fontFiles.map(async ({ name, file, weight }) => ({
      name,
      weight,
      style: "normal" as const,
      data: await readFile(path.join(fontDir, file)),
    })),
  );
}

export async function renderOgImage(element: ReactElement) {
  fontsPromise ??= readFonts();
  return new ImageResponse(element, { ...ogSize, fonts: await fontsPromise });
}

/**
 * public 폴더의 이미지를 Satori에 넣을 수 있는 PNG data URL로 읽음
 * 글 이미지는 대부분 WebP·GIF인데 Satori가 WebP를 읽지 못해, 들어갈 크기로 잘라 PNG로 바꿈 (GIF는 첫 장면)
 */
export async function publicImage(src: string, width: number, height: number) {
  const png = await sharp(path.join(process.cwd(), "public", src))
    .resize(width * 2, height * 2, { fit: "cover" })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

// Pretendard SemiBold의 글자 폭(em, 실제 글꼴에서 측정한 평균)으로 너비를 어림
export function estimateWidth(text: string, letterSpacing = 0) {
  let em = 0;
  for (const char of text) {
    if (/[가-힣]/.test(char)) em += 0.864;
    else if (char === " ") em += 0.238;
    else if (/[A-Z]/.test(char)) em += 0.662;
    else if (/[0-9]/.test(char)) em += 0.606;
    else em += 0.529;
    em += letterSpacing;
  }
  return em;
}

/**
 * 제목이 width 안에 최대 두 줄로 들어가는 가장 큰 글자 크기와 줄 나눔을 찾음
 * 두 줄일 때는 단어 경계 중 두 줄 길이가 가장 비슷해지는 곳에서 나눠 마지막 줄에 한 단어만 남지 않게 함
 * (Satori의 textWrap: balance는 lineClamp와 함께 쓰면 들어가는 글자도 말줄임표로 잘라냄)
 */
export function fitTitle(
  text: string,
  width: number,
  { sizes = [52, 40], letterSpacing = -0.03 }: { sizes?: number[]; letterSpacing?: number } = {},
) {
  // 어림값이 실제보다 작을 때를 대비해 여유를 둠
  const usable = width * 0.95;
  const words = text.split(" ");

  for (const size of sizes) {
    const max = usable / size;
    if (estimateWidth(text, letterSpacing) <= max) return { size, lines: [text] };

    let best: { lines: string[]; longest: number } | undefined;
    for (let i = 1; i < words.length; i++) {
      const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const longest = Math.max(...lines.map((line) => estimateWidth(line, letterSpacing)));
      if (longest <= max && (!best || longest < best.longest)) best = { lines, longest };
    }
    if (best) return { size, lines: best.lines };
  }

  // 어떻게 나눠도 두 줄에 들어가지 않으면 가장 작은 크기로 두고 Satori의 줄바꿈·말줄임에 맡김
  return { size: sizes[sizes.length - 1], lines: [text] };
}

/** 정적 경로에 없는 글로 들어온 요청 */
export const notFoundImage = () => new Response("Not Found", { status: 404 });

/**
 * portfolio 공유 이미지처럼 왼쪽에 주소, 오른쪽에 현재 위치를 두고 내용은 아래쪽에 붙여 쌓음
 * align이 center면 내용을 세로 가운데에 둠 (썸네일이 있는 글)
 */
export function OgFrame({
  label,
  align = "end",
  children,
}: {
  label: string;
  align?: "end" | "center";
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: `${PADDING_Y}px ${PADDING_X}px`,
        backgroundColor: ogColors.background,
        color: ogColors.primary,
        fontFamily: sans,
        letterSpacing: "-0.01em",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: mono,
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 600 }}>blog.sid12g.dev</div>
        <div style={{ fontSize: 24, fontWeight: 500, color: ogColors.secondary }}>
          {label}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: align === "end" ? "flex-end" : "center",
          flex: 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** 여러 줄로 나눈 제목 (fitTitle 결과) */
export function OgTitle({ title }: { title: ReturnType<typeof fitTitle> }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        fontSize: title.size,
        fontWeight: 600,
        lineHeight: 1.3,
        letterSpacing: "-0.03em",
      }}
    >
      {title.lines.map((line) => (
        <div
          key={line}
          style={{ display: "block", wordBreak: "keep-all", lineClamp: 2 }}
        >
          {line}
        </div>
      ))}
    </div>
  );
}

/** 제목 아래 보조 문구 (글 요약, 블로그 소개) */
export function OgCaption({
  children,
  size = 28,
  lines = 2,
  marginTop = 20,
}: {
  children: ReactNode;
  size?: number;
  lines?: number;
  marginTop?: number;
}) {
  return (
    <div
      style={{
        display: "block",
        marginTop,
        fontSize: size,
        fontWeight: 500,
        lineHeight: 1.45,
        color: ogColors.secondary,
        wordBreak: "keep-all",
        lineClamp: lines,
      }}
    >
      {children}
    </div>
  );
}

const CHIP_FONT_SIZE = 22;
const CHIP_PADDING_X = 16;
const CHIP_GAP = 10;

/**
 * 사이트의 태그 칩처럼 옅은 배경을 깐 태그 목록
 * width 안에 한 줄로 들어가는 만큼만 앞에서부터 보여줌
 */
export function OgTags({
  tags,
  width,
  marginTop = 36,
}: {
  tags: readonly string[];
  width: number;
  marginTop?: number;
}) {
  const visible: string[] = [];
  let used = 0;
  for (const tag of tags) {
    const chip =
      estimateWidth(tag) * CHIP_FONT_SIZE + CHIP_PADDING_X * 2 + (visible.length ? CHIP_GAP : 0);
    if (used + chip > width * 0.95) break;
    visible.push(tag);
    used += chip;
  }
  if (visible.length === 0) return null;

  return (
    <div style={{ display: "flex", gap: CHIP_GAP, marginTop }}>
      {visible.map((tag) => (
        <div
          key={tag}
          style={{
            display: "flex",
            padding: `10px ${CHIP_PADDING_X}px`,
            borderRadius: 12,
            backgroundColor: ogColors.surfaceStrong,
            fontSize: CHIP_FONT_SIZE,
            fontWeight: 500,
            lineHeight: 1,
            color: ogColors.secondary,
            whiteSpace: "nowrap",
          }}
        >
          {tag}
        </div>
      ))}
    </div>
  );
}

/**
 * 테두리를 두른 둥근 이미지 (흰 바탕 이미지도 배경과 구분되게 함)
 * Satori는 overflow: hidden만으로는 둥근 모서리 밖을 잘라내지 못해 이미지에도 radius를 줌
 */
export function OgRoundedImage({
  src,
  width,
  height,
  radius,
}: {
  src: string;
  width: number;
  height: number;
  radius: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        width,
        height,
        flexShrink: 0,
        borderRadius: radius,
        border: `1px solid ${ogColors.line}`,
        backgroundColor: ogColors.surface,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori는 img 요소만 지원 */}
      <img
        src={src}
        alt=""
        width={width - 2}
        height={height - 2}
        style={{ objectFit: "cover", borderRadius: radius - 1 }}
      />
    </div>
  );
}
