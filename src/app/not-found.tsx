import type { Metadata } from "next";
import NotFoundView from "@/components/not-found-view";

const REDIRECT_SECONDS = 10;

export const metadata: Metadata = {
  title: "404 • sead post",
};

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col justify-center py-10">
      {/* JS가 꺼져 있을 때만 동작하는 자동 이동. 클라이언트 이동으로 404를 벗어난 뒤 뒤늦게 새로고침되지 않도록 noscript 안에 둠 */}
      <noscript>
        <meta httpEquiv="refresh" content={`${REDIRECT_SECONDS};url=/`} />
      </noscript>
      <NotFoundView seconds={REDIRECT_SECONDS} />
    </div>
  );
}
