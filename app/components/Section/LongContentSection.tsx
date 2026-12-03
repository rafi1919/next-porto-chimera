"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { type Project } from "../TicketCard";
import projectData from "@/public/data/project_data.json";

gsap.registerPlugin(ScrollTrigger);

const Hl = ({ children }: { children: ReactNode }) => <span className="text-diamond-600">{children}</span>;

/** Act 1 copy — same three beats as AboutSection. */
const STEPS: ReactNode[] = [
    <><Hl>rainoutside</Hl> isn&apos;t a brand yet.</>,
    <>It&apos;s a one-person project by <Hl>Rafi</Hl>, a front-end developer who&apos;s working his way toward full-stack and, someday, game development.</>,
    <>For now it&apos;s a place to <Hl>build</Hl> in the open, try <Hl>new ideas</Hl>, and learn by shipping them.</>,
];
/** Act 3 copy — MotoSection's lines. */
const MOTTO = ["Process, it's like rain.", "Slow, quick, or hard,", "it all adds up."];
const PROJECTS = projectData.slice(0, 4) as Project[];
const pad = (i: number) => String(i + 1).padStart(2, "0");

/** 4 vertical lines, 25% apart, so the 3 gaps between them hold the 3 steps. */
const VLINES = 4;
const VGAP = 0.25;
/** How far each half of an act-3 line travels, as a fraction of stage width. */
const SPLIT = 0.42;

/**
 * Three acts, ported from the "Scroll Lines" prototype:
 * 1. four vertical lines draw, carry the About beats, then rotate flat onto…
 * 2. …the row borders of a normally scrolling project list, and
 * 3. three horizontal lines split open left/right to reveal the motto.
 * Acts 1 and 3 are sticky runways (house pattern), not ScrollTrigger pins.
 */
export default function LongContentSection() {
    const rootRef = useRef<HTMLDivElement | null>(null);

    // Lenis drives window scroll on its own rAF; keep ScrollTrigger in step with it.
    useLenis(() => ScrollTrigger.update());

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const $ = (s: string) => gsap.utils.toArray<HTMLElement>(s, root);
        const [runway1, runway2] = $("[data-runway]");
        const [stage1, stage2] = $("[data-stage]");
        const list = root.querySelector("[data-list]");

        const mm = gsap.matchMedia();
        mm.add(
            {
                // isMobile is unused but required: gsap.matchMedia's object form only runs the
                // callback when at least one query matches (see AboutSection).
                isDesktop: "(min-width: 1024px)",
                isMobile: "(max-width: 1023px)",
                reduce: "(prefers-reduced-motion: reduce)",
            },
            (ctx) => {
                if ((ctx.conditions as { reduce: boolean }).reduce) return; // motion-reduce: classes own the static layout

                // Stage is --stage tall, not 100vh — measure it, don't read innerHeight.
                // getBoundingClientRect, not clientHeight: --stage can be fractional and a
                // rounded height puts the rotated lines up to 1px off the list's borders.
                const W = () => stage1.getBoundingClientRect().width;
                const H = () => stage1.getBoundingClientRect().height;
                const OPEN = "inset(0% 0% 0% 0%)";

                /* ---- Act 1: draw, text, rotate flat ---- */
                const lines = $("[data-vline]");
                const steps = $("[data-step]");
                gsap.set(lines, { xPercent: -50, yPercent: -50, x: (i) => (i - (VLINES - 1) / 2) * VGAP * W() });

                let done = false;
                const setDone = (d: boolean) => {
                    if (d === done) return;
                    done = d;
                    gsap.set(list, { autoAlpha: d ? 1 : 0 });
                    gsap.set(stage1, { autoAlpha: d ? 0 : 1 });
                };

                const tl = gsap.timeline({
                    defaults: { ease: "power2.out" },
                    // Hand off on the TIMELINE's progress, not the ScrollTrigger's: scrub makes
                    // the animation trail the scroll, so scroll progress hits 1 while the lines
                    // are still rotating — swapping then snaps them onto the borders.
                    onUpdate: () => setDone(tl.progress() >= 1),
                    scrollTrigger: {
                        trigger: runway1,
                        start: "top top",
                        end: "bottom bottom",
                        scrub: 1,
                        invalidateOnRefresh: true,
                    },
                });
                tl.to("[data-hint]", { opacity: 0, duration: 0.3 }, 0);
                lines.forEach((ln, i) => {
                    const [top, bot] = ln.children;
                    tl.to(top, { clipPath: OPEN, duration: 0.5, ease: "none" }, i * 0.6)
                        .to(bot, { clipPath: OPEN, duration: 0.5, ease: "none" }, i * 0.6 + 0.5);
                });
                // Same reveal as AboutSection: rise out of faint grey, one by one, and stay.
                tl.fromTo(
                    steps,
                    { opacity: 0.15, y: 32, filter: "grayscale(1)" },
                    { opacity: 1, y: 0, filter: "grayscale(0)", duration: 1, stagger: 1, ease: "none" },
                    "+=0.2"
                )
                    .to({}, { duration: 0.8 })
                    .to(steps, { opacity: 0, duration: 0.8 })
                    .to(lines, {
                        rotation: 90,
                        scaleY: () => W() / H(),
                        x: 0,
                        y: (i) => (i - 1) * 0.5 * H(), // lands exactly on the list's row borders
                        duration: 2.5,
                        ease: "power2.inOut",
                        stagger: 0.15,
                    }, "+=0.1")
                    .to({}, { duration: 0.5 });

                /* Act 2 needs no JS: hand-off leaves two empty rows on screen and the
                   projects just scroll up from below like a normal page. */

                /* ---- Act 3: horizontal lines split, motto appears in the gap ---- */
                gsap.timeline({
                    defaults: { ease: "power3.inOut" },
                    scrollTrigger: {
                        trigger: runway2,
                        start: "top top",
                        end: "bottom bottom",
                        scrub: 0.6,
                        invalidateOnRefresh: true,
                    },
                })
                    // Lines start in act 2's rhythm (half a stage apart, the top one sitting on
                    // the list's last border), so scrolling in reads as more rows. Once the
                    // stage sticks they glide together to act 3's quarter spacing.
                    // start = i * 0.5H, rest = (0.25 + 0.25i)H, so the offset is (i - 1) * 0.25H.
                    .fromTo(
                        $("[data-hline]"),
                        { y: (i) => (i - 1) * 0.25 * stage2.getBoundingClientRect().height },
                        { y: 0, duration: 1.2, ease: "power2.inOut" }
                    )
                    .to({}, { duration: 0.3 })
                    .to($("[data-half='l']"), { x: () => -SPLIT * stage2.clientWidth, duration: 2, stagger: 0.15 })
                    .to($("[data-half='r']"), { x: () => SPLIT * stage2.clientWidth, duration: 2, stagger: 0.15 }, "<")
                    .fromTo(
                        $("[data-word]"),
                        { opacity: 0, yPercent: 40 },
                        { opacity: 1, yPercent: 0, duration: 1, stagger: 0.4, ease: "power2.out" },
                        "-=1.2"
                    )
                    .to({}, { duration: 1 });
            }
        );

        /* ---- Act 2 hover preview: one floating image follows the cursor ---- */
        // ponytail: fine-pointer hover only; touch gets the inline thumbnail in each row instead.
        mm.add("(hover: hover) and (pointer: fine)", () => {
            const preview = root.querySelector<HTMLElement>("[data-preview]");
            if (!preview || !list) return;
            const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
            gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.8, autoAlpha: 0 });
            const xTo = gsap.quickTo(preview, "x", { duration: calm ? 0 : 0.5, ease: "power3" });
            const yTo = gsap.quickTo(preview, "y", { duration: calm ? 0 : 0.5, ease: "power3" });

            const move = (e: Event) => {
                const { clientX, clientY } = e as MouseEvent;
                xTo(clientX);
                yTo(clientY);
            };
            const enter = (e: Event) => {
                const img = (e.currentTarget as HTMLElement).dataset.img;
                preview.style.backgroundImage = `url(${img})`;
                gsap.to(preview, { autoAlpha: 1, scale: 1, duration: calm ? 0 : 0.3, overwrite: "auto" });
            };
            const leave = () => gsap.to(preview, { autoAlpha: 0, scale: 0.8, duration: calm ? 0 : 0.25, overwrite: "auto" });

            const rows = $("[data-row]");
            list.addEventListener("mousemove", move);
            rows.forEach((r) => {
                r.addEventListener("mouseenter", enter);
                r.addEventListener("mouseleave", leave);
            });
            return () => {
                list.removeEventListener("mousemove", move);
                rows.forEach((r) => {
                    r.removeEventListener("mouseenter", enter);
                    r.removeEventListener("mouseleave", leave);
                });
            };
        });

        return () => mm.revert();
    }, []);

    return (
        <div ref={rootRef} className="w-full overflow-x-clip">
            {/* Act 1 */}
            <div data-runway className="relative h-[600vh] motion-reduce:h-auto">
                <div
                    data-stage
                    className="sticky top-0 h-(--stage,100svh) overflow-hidden motion-reduce:static motion-reduce:h-auto"
                >
                    {Array.from({ length: VLINES }, (_, i) => (
                        <div key={i} data-vline aria-hidden className="absolute left-1/2 top-1/2 h-full w-0.5 motion-reduce:hidden">
                            <i className="block h-1/2 bg-diamond-900 [clip-path:inset(0_0_100%_0)]" />
                            <i className="block h-1/2 bg-diamond-900 [clip-path:inset(0_0_100%_0)]" />
                        </div>
                    ))}

                    {/* Phones: stacked and padded over the lines. md+: one step per gap, stepping
                        down diagonally like AboutSection's grid. */}
                    <div className="absolute inset-0 flex flex-col justify-center gap-6 px-6 motion-reduce:static motion-reduce:py-20 md:block md:p-0">
                        {STEPS.map((step, i) => (
                            <p
                                key={i}
                                data-step
                                style={{ "--i": i } as CSSProperties}
                                className="bg-diamond-50 py-2 text-lead text-diamond-900 opacity-15 motion-reduce:opacity-100 md:absolute md:left-[calc(50%+(var(--i)-1.5)*25%+24px)] md:top-[calc(25%+var(--i)*25%)] md:w-[calc(25%-48px)] md:-translate-y-1/2 md:bg-transparent md:py-0 motion-reduce:md:static motion-reduce:md:mx-auto motion-reduce:md:w-auto motion-reduce:md:max-w-3xl motion-reduce:md:translate-y-0 motion-reduce:md:py-3"
                            >
                                {step}
                            </p>
                        ))}
                    </div>

                    <span
                        data-hint
                        className="absolute bottom-[6%] left-1/2 -translate-x-1/2 font-mono text-label uppercase text-diamond-900/80 motion-reduce:hidden"
                    >
                        Scroll
                    </span>
                </div>
            </div>

            {/* Act 2 — overlaps the last frame of act 1: the rotated lines become the borders
                of two empty rows, and the projects wait below them to be scrolled into. */}
            <ul
                data-list
                className="invisible relative -mt-(--stage,100svh) motion-reduce:visible motion-reduce:mt-0"
            >
                {[0, 1].map((k) => (
                    <li
                        key={`empty-${k}`}
                        aria-hidden
                        className="relative h-[calc(var(--stage,100svh)/2)] before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:bg-diamond-900 motion-reduce:hidden"
                    />
                ))}
                {PROJECTS.map((p, i) => (
                    <li
                        key={p.id}
                        className="relative h-[calc(var(--stage,100svh)/2)] before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:bg-diamond-900 last:after:absolute last:after:inset-x-0 last:after:-bottom-px last:after:h-0.5 last:after:bg-diamond-900"
                    >
                        <a
                            data-row
                            data-img={p.image}
                            href={p.href}
                            target="_blank"
                            rel="noreferrer"
                            className={`group flex h-full items-center justify-between gap-6 px-6 sm:px-[8vw] ${
                                i % 2 ? "flex-row-reverse text-right" : ""
                            }`}
                        >
                            <div className="flex flex-col gap-3">
                                <span
                                    aria-hidden
                                    className="tagline text-transparent [-webkit-text-stroke:1px_var(--color-diamond-300)]"
                                >
                                    {pad(i)}
                                </span>
                                <p className={`hidden max-w-[36ch] text-diamond-900/80 sm:block ${i % 2 ? "ml-auto" : ""}`}>
                                    {p.description}
                                </p>
                            </div>
                            <div className={`flex items-center gap-4 ${i % 2 ? "flex-row-reverse" : ""}`}>
                                {/* Touch has no hover, so it gets the image inline. */}
                                <div
                                    aria-hidden
                                    className="hidden aspect-4/3 w-24 flex-none rounded bg-diamond-100 bg-cover bg-center [@media(hover:none)]:block"
                                    style={{ backgroundImage: `url(${p.image})` }}
                                />
                                <h3 className="tagline text-diamond-900 transition-colors duration-300 group-hover:text-diamond-600">
                                    {p.name}
                                </h3>
                            </div>
                        </a>
                    </li>
                ))}
            </ul>

            <div
                data-preview
                aria-hidden
                className="pointer-events-none invisible fixed left-0 top-0 z-40 aspect-4/3 w-[min(28vw,26rem)] rounded bg-diamond-100 bg-cover bg-center shadow-xl"
            />

            {/* Act 3 */}
            {/* 380vh, up from 300: the converge step added ~1.5 timeline units; without the
                extra runway the split would just play faster. */}
            <div data-runway className="relative h-[380vh] motion-reduce:h-auto">
                <div
                    data-stage
                    className="sticky top-0 h-(--stage,100svh) overflow-hidden motion-reduce:static motion-reduce:flex motion-reduce:h-auto motion-reduce:flex-col motion-reduce:gap-6 motion-reduce:py-20"
                >
                    {MOTTO.map((text, i) => {
                        const top = `calc(50% + ${(i - 1) * 25}%)`;
                        return (
                            <div key={text} className="contents">
                                <div data-hline aria-hidden className="absolute inset-x-0 flex h-0.5 -translate-y-1/2 motion-reduce:hidden" style={{ top }}>
                                    <b data-half="l" className="h-0.5 flex-1 bg-diamond-900" />
                                    <b data-half="r" className="h-0.5 flex-1 bg-diamond-900" />
                                </div>
                                <p
                                    className="absolute inset-x-0 -translate-y-1/2 overflow-hidden px-6 text-center motion-reduce:static motion-reduce:translate-y-0"
                                    style={{ top }}
                                >
                                    <span data-word className="tagline block text-diamond-900 opacity-0 motion-reduce:opacity-100">
                                        {text}
                                    </span>
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
