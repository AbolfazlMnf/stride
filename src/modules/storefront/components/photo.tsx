import Image from "next/image";
import type { StaticImageData } from "next/image";
import { productPhoto } from "../media";

export function Photo({ source, alt, className = "", eager = false }: {
  source?: string | StaticImageData | null; alt: string; className?: string; eager?: boolean;
}) {
  return (
    <div className={"store-photo " + className}>
      {source && <Image src={source} alt={alt} fill unoptimized={typeof source === "string" && !source.startsWith("/")}
        preload={eager} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 45vw" />}
    </div>
  );
}

export function ProductPhoto({ name, image, className }: { name: string; image?: { url: string; alt: string }; className?: string }) {
  return <Photo source={image?.url ?? productPhoto(name)} alt={image?.alt ?? name} className={className} />;
}
