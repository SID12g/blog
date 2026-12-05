import {
  OG_CONTENT_WIDTH,
  OgCaption,
  OgFrame,
  OgRoundedImage,
  OgTags,
  OgTitle,
  fitTitle,
  notFoundImage,
  ogContentType,
  ogSize,
  publicImage,
  renderOgImage,
} from "@/components/og-image";
import { formatDate } from "@/date";
import { siteName } from "@/metadata";
import { getBlogPosts } from "@/utils";

const THUMBNAIL_WIDTH = 528;
const THUMBNAIL_HEIGHT = (THUMBNAIL_WIDTH * 9) / 16;
const COLUMN_GAP = 56;
const TEXT_WIDTH = OG_CONTENT_WIDTH - THUMBNAIL_WIDTH - COLUMN_GAP;

// 이미지 경로(Route Handler)는 글 페이지의 정적 경로를 물려받지 않아 직접 지정
export function generateStaticParams() {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

export const alt = `글 제목과 요약 · ${siteName}`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: { slug: string } }) {
  const post = getBlogPosts().find((post) => post.slug === params.slug);
  if (!post) return notFoundImage();

  const { title, summary, publishedAt, image } = post.metadata;
  // 글 페이지의 태그 순서와 같게 정렬
  const tags = [...(post.metadata.tag ?? [])].sort();
  const label = formatDate(publishedAt);

  // 대표 이미지(frontmatter의 image)가 있으면 글 페이지 상단처럼 16:9 썸네일을 오른쪽에 둠
  if (image && image.startsWith("/")) {
    const thumbnail = await publicImage(image, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);

    return renderOgImage(
      <OgFrame label={label} align="center">
        <div style={{ display: "flex", alignItems: "center", gap: COLUMN_GAP }}>
          <div style={{ display: "flex", flexDirection: "column", width: TEXT_WIDTH }}>
            <OgTitle title={fitTitle(title, TEXT_WIDTH)} />
            {summary && (
              <OgCaption size={26} lines={3} marginTop={16}>
                {summary}
              </OgCaption>
            )}
            <OgTags tags={tags} width={TEXT_WIDTH} marginTop={28} />
          </div>
          <OgRoundedImage
            src={thumbnail}
            width={THUMBNAIL_WIDTH}
            height={THUMBNAIL_HEIGHT}
            radius={16}
          />
        </div>
      </OgFrame>,
    );
  }

  // 글 페이지 머리말과 같은 순서: 제목 → 요약 → 태그
  return renderOgImage(
    <OgFrame label={label}>
      <OgTitle
        title={fitTitle(title, OG_CONTENT_WIDTH, { sizes: [64, 54, 46] })}
      />
      {summary && <OgCaption>{summary}</OgCaption>}
      <OgTags tags={tags} width={OG_CONTENT_WIDTH} />
    </OgFrame>,
  );
}
