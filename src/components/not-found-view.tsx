"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFoundView({ seconds }: { seconds: number }) {
  const router = useRouter();
  const [count, setCount] = useState(seconds);

  useEffect(() => {
    if (count === 0) {
      router.replace("/");
      return;
    }
    const timer = window.setTimeout(() => setCount((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [count, router]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-sm leading-[1.2] font-medium text-tertiary">
          404
        </p>
        <h1 className="text-lg leading-[1.2] font-semibold text-primary">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="text-sm leading-[1.7] text-secondary">
          요청하신 페이지가 존재하지 않거나 이동되었습니다.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Link
          href="/"
          replace
          data-cursor="lift"
          className="rounded-lg bg-invert-bg px-3 py-1.5 text-xs leading-[normal] font-medium text-invert-fg transition-colors duration-150 hover:bg-invert-hover"
        >
          홈으로 이동
        </Link>
        <p
          aria-live="polite"
          className="text-xs leading-[1.2] font-medium text-tertiary tabular-nums"
        >
          {count}초 후 홈으로 이동합니다
        </p>
      </div>
    </div>
  );
}
