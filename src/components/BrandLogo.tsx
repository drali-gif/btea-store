import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  /** للهيدر: أصغر — للهيرو: أكبر */
  size?: "header" | "hero";
  /** إخفاء كلمة BETA.STORE إذا كانت مدمجة في ملف الصورة */
  showWordmark?: boolean;
};

export function BrandLogo({
  className = "",
  size = "header",
  showWordmark = true,
}: BrandLogoProps) {
  const isHero = size === "hero";
  return (
    <div
      className={`flex items-center gap-2 sm:gap-3 ${className}`}
    >
      <Image
        src="/brand/beta-store-logo.png"
        alt="BETA.STORE"
        width={isHero ? 260 : 180}
        height={isHero ? 260 : 180}
        priority={size === "header"}
        className={`logo-glow shrink-0 object-contain object-center ${
          isHero
            ? "h-32 w-auto max-h-36 sm:h-40 sm:max-h-44"
            : "h-14 w-auto max-h-16 sm:h-16 sm:max-h-[4.25rem]"
        }`}
        sizes={
          isHero
            ? "(max-width: 640px) 200px, 260px"
            : "(max-width: 640px) 56px, 72px"
        }
      />
      {showWordmark && (
        <span className="text-xl font-bold tracking-wide text-white sm:text-2xl">
          BETA.STORE
        </span>
      )}
    </div>
  );
}
