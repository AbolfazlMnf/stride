import { operations } from "@/server/operations";
import { ButtonLink } from "@/components/ui/store-button";
import { Products } from "@/modules/storefront/components/products";
import { Enter } from "@/modules/storefront/components/enter";
import { Photo } from "@/modules/storefront/components/photo";
import { aero, lifestyle } from "@/modules/storefront/media";
import { wishlistState } from "@/modules/storefront/services/catalog";
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { items } = await operations.products({ pageSize: 3 });
  const wishlist = await wishlistState(items.map(item => item.id));
  const featured = items.find(item => item.name.toUpperCase() === "AERO 01");
  return <>
    <section className="campaign">
      <div className="campaign-copy"><p className="eyebrow">THE STRIDE COLLECTION / 2027</p>
        <h1 className="display">MOVE<br />DIFFERENT.</h1>
        <p>Purpose-built for the miles in between.</p>
        <ButtonLink href="/sneakers?sort=newest">SHOP THE DROP →</ButtonLink>
      </div>
      <Photo source={aero} alt="AERO 01 sneaker in Bone and Fire" eager />
    </section>
    <div className="release-strip">DESIGNED TO GO FURTHER<span> / LIMITED DROP / DESIGNED TO GO FURTHER</span></div>
    <section className="store-section home-products">
      <h2 className="display">FRESH IN.</h2><p className="intro">The next rotation starts here.</p>
      <Enter><Products items={items} {...wishlist} returnTo="/" /></Enter>
      <ButtonLink className="secondary" href="/sneakers">SHOP ALL SNEAKERS →</ButtonLink>
    </section>
    <section className="lifestyle">
      <Photo source={lifestyle} alt="Runner in AERO 01 sneakers on outdoor stairs" />
      <div><h2 className="display">THE CITY<br />IS YOURS.</h2>
        <p>Every street is a starting line.</p>
        <ButtonLink href={featured ? "/sneakers/" + featured.slug : "/sneakers"}>{featured ? "DISCOVER AERO →" : "DISCOVER SNEAKERS →"}</ButtonLink></div>
    </section>
  </>;
}
