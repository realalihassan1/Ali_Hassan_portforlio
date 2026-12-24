import Image from "next/image";
import portrait from "@/assets/portrait.webp";
import { profile } from "@/data/profile";

/**
 * Ali's own photograph with only the background removed. The left doorway post
 * stands where a post hid his arm in the original, so nothing had to be invented.
 */
export function HeroPortrait() {
  return (
    <div className="hero-recede relative mx-auto aspect-[604/897] h-[min(41svh,24rem)] short:absolute short:bottom-0 short:left-[73%] short:h-[80svh] short:-translate-x-1/2 [@media(max-height:42rem)_and_(orientation:portrait)]:h-[35svh] lg:absolute lg:bottom-0 lg:left-[73%] lg:h-[min(82svh,52vw,48rem)] min-[140rem]:h-[min(82svh,56rem)] lg:-translate-x-1/2">
      <div
        aria-hidden="true"
        className="absolute inset-x-[-18%] bottom-0 top-[18%] bg-[radial-gradient(50%_55%_at_50%_62%,rgb(5_8_15/80%),transparent)]"
      />
      <Image
        src={portrait}
        alt={`${profile.name}, arms crossed, wearing a navy henley shirt`}
        preload
        quality={90}
        sizes="(min-width: 64rem) 38rem, 17rem"
        className="hero-arrive relative size-full mask-[linear-gradient(to_bottom,#000_80%,transparent)] object-contain"
      />
      <DoorPost className="left-[4.4%] -translate-x-full" />
      <DoorPost className="right-[-9%] hidden lg:block" />
    </div>
  );
}

function DoorPost({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute bottom-0 h-[88%] w-3 bg-linear-to-r from-[#0d1422] via-[#33435f] to-[#141d2f] mask-[linear-gradient(to_bottom,transparent,#000_25%,#000_80%,transparent)] lg:h-svh lg:w-5 ${className}`}
    />
  );
}
