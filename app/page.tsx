import PhotoBooth from "@/components/photobooth";
import { Sparkle, StarDoodle, Squiggle, Zigzag, Swirl } from "@/components/doodles";

export default function Home() {
    return (
        <main className="relative min-h-screen overflow-x-hidden bg-paper text-ink">
            <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="paper-dots absolute inset-0 opacity-70" />
                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blush/60 blur-3xl" />
                <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-mint/60 blur-3xl" />
                <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-lilac/60 blur-3xl" />

                <Sparkle className="absolute left-[4%] top-16 hidden h-16 w-16 rotate-[-12deg] text-coral/70 sm:block" />
                <StarDoodle className="absolute right-[5%] top-24 hidden h-14 w-14 rotate-12 text-plum/60 md:block" />
                <Swirl className="absolute bottom-16 left-[3%] hidden h-20 w-20 text-sage/60 lg:block" />
                <Squiggle className="absolute right-[4%] bottom-20 hidden h-14 w-44 rotate-[-6deg] text-plum/50 lg:block" />
                <Zigzag className="absolute left-[38%] top-6 hidden h-8 w-36 text-coral/45 xl:block" />
            </div>
            <div className="relative z-10">
                <PhotoBooth />
            </div>
        </main>
    );
}
