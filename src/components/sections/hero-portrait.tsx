import Image from "next/image";
import portrait from "@/assets/portrait.webp";
import { profile } from "@/data/profile";

/**
 * Ali's own photograph with only the background removed. The left doorway post
 * stands where a post hid his arm in the original, so nothing had to be invented.
 */
export function HeroPortrait() {
  return (
    <div className="hero-recede relative mx-auto mt-3 aspect-[604/897] h-[36svh] short:mt-0 beside:mt-0 short:absolute short:bottom-0 short:left-[73%] short:h-[80svh] short:-translate-x-1/2 [@media(max-height:42rem)_and_(orientation:portrait)]:h-[34svh] beside:absolute beside:bottom-0 beside:left-[73%] beside:h-[min(82svh,52vw)] beside:-translate-x-1/2">
      <Image
        src={portrait}
        alt={`${profile.name}, arms crossed, wearing a navy henley shirt`}
        preload
        quality={90}
        sizes="(min-width: 64rem) 38rem, 17rem"
        className="hero-arrive relative size-full mask-[linear-gradient(to_bottom,#000_80%,transparent)] object-contain"
      />
      <DoorPost className="left-[4.4%] -translate-x-full" />
      <DoorPost className="right-[-9%] hidden beside:block" />
    </div>
  );
}

function DoorPost({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute bottom-0 h-[88%] w-3 border-l border-[#2c3b58] bg-[#141e33] mask-[linear-gradient(to_bottom,#000_82%,transparent)] beside:h-svh beside:w-5 ${className}`}
    />
  );
}
