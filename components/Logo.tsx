// Imagem servida como arquivo estático: sem otimização de servidor, o caminho
// precisa do basePath do GitHub Pages (ex.: /agenda-universitaria-next).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function Logo() {
  return (
    <span className="logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${basePath}/logo-unifil.png`}
        alt="UniFil — Centro Universitário Filadélfia"
        width={501}
        height={145}
      />
    </span>
  );
}