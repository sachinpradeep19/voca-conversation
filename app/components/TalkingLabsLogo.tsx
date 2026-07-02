import Image from "next/image";

type TalkingLabsLogoProps = {
  className?: string;
  size?: number;
};

export default function TalkingLabsLogo({
  className = "",
  size = 56,
}: TalkingLabsLogoProps) {
  return (
    <Image
      src="/talkinglabs-logo.png"
      alt="Talking Labs"
      width={size}
      height={size}
      className={`voca-logo ${className}`.trim()}
      priority
    />
  );
}
