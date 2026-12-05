import {
  OG_CONTENT_WIDTH,
  OgCaption,
  OgFrame,
  OgTags,
  ogContentType,
  ogFonts,
  ogSize,
  renderOgImage,
} from "@/components/og-image";
import { siteDescription, siteName } from "@/metadata";
import { getBlogPosts, getTagCounts } from "@/utils";

// 홈과, 공유 이미지를 따로 두지 않은 페이지(404 등)의 링크 미리보기
export const alt = `${siteName} · 조성민(Sungmin Cho)의 개발 블로그`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  const count = getBlogPosts().length;
  // 홈의 태그 목록처럼 글이 많은 순서
  const tags = getTagCounts().map(({ tag }) => tag);

  return renderOgImage(
    <OgFrame label={`${count} posts`}>
      {/* 홈 제목처럼 mono로 표시 */}
      <div
        style={{
          fontFamily: ogFonts.mono,
          fontSize: 76,
          fontWeight: 600,
          lineHeight: 1.2,
          letterSpacing: "-0.03em",
        }}
      >
        {siteName}
      </div>
      <OgCaption>{siteDescription}</OgCaption>
      <OgTags tags={tags} width={OG_CONTENT_WIDTH} marginTop={40} />
    </OgFrame>,
  );
}
