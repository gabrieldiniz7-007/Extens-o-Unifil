import Image from "next/image";

export function Logo() {
  return (
    <span className="logo">
      <Image
        src="/logo-unifil.png"
        alt="UniFil — Centro Universitário Filadélfia"
        width={501}
        height={145}
        priority
      />
    </span>
  );
}
