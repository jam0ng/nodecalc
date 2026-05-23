"use client";

type Color = "blue" | "orange" | "green" | "red";

const COLOR: Record<Color, string> = {
  blue:   "bg-blue-100 text-blue-700 ring-1 ring-blue-300",
  orange: "bg-orange-100 text-orange-700 ring-1 ring-orange-300",
  green:  "bg-green-100 text-green-700 ring-1 ring-green-300",
  red:    "bg-red-100 text-red-700 ring-1 ring-red-300",
};

/** 노드 내부 상/중/하 행에 배치하는 포트 배지. onClick 있으면 클릭 토글 가능. */
export function PortBadge({
  color,
  onClick,
  children,
}: {
  color: Color;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const base = `shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold leading-none select-none`;

  if (onClick) {
    return (
      <button
        className={`${base} ${COLOR[color]} cursor-pointer transition-opacity hover:opacity-80`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
      >
        {children}
      </button>
    );
  }

  return (
    <span className={`${base} ${COLOR[color]} pointer-events-none`}>
      {children}
    </span>
  );
}
