import Image from "next/image";

export function Logo({
  height = 100,
  className = "",
}: {
  height?: number;
  className?: string;
}) {
  return (
    <Image
      src="/logo.png"
      alt="Kaytlee"
      width={height * 2}
      height={height}
      className={`h-auto w-auto object-contain ${className}`}
      style={{ height }}
      priority
    />
  );
}
