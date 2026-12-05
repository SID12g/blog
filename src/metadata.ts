import type { Metadata } from "next";

export const siteName = "sead post";
// 검색 결과와 링크 미리보기(Open Graph)에 쓰는 블로그 설명
export const siteDescription =
  "프로덕트 엔지니어 조성민이 개발하며 배우고 겪은 것들을 기록합니다.";
export const author = { name: "Sungmin Cho", url: "https://sid12g.dev" };

type Article = {
  publishedTime: string;
  tags?: string[];
};

/**
 * 페이지마다 제목·설명·주소를 Open Graph와 함께 지정합니다.
 *
 * 메타데이터는 얕게 병합되어, 하위 페이지가 openGraph를 지정하면 레이아웃의 openGraph(사이트 이름·언어 등)는
 * 통째로 사라집니다. 그래서 모든 페이지가 이 함수로 필요한 값을 다시 채웁니다.
 * openGraph.images는 지정하지 않아야 같은 폴더의 opengraph-image.tsx가 적용됩니다.
 * (X 카드의 제목·설명·이미지와 summary_large_image는 Next.js가 openGraph에서 채움)
 */
export function pageMetadata(
  path: string,
  { title, description }: { title: string; description: string },
  article?: Article,
): Metadata {
  const common = {
    siteName,
    title,
    description,
    url: path,
    locale: "ko_KR",
  };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: article
      ? {
          ...common,
          type: "article",
          publishedTime: article.publishedTime,
          authors: [author.url],
          tags: article.tags,
        }
      : { ...common, type: "website" },
  };
}
