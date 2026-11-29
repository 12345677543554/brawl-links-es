import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Box, CalendarDays, CircleDot, Gamepad2, Gem, Radio, Shield, Sparkles, Swords } from "lucide-react";
import nori from "@/assets/brawl/nori-official.png.asset.json";
import leon from "@/assets/brawl/leon-model.png.asset.json";
import cordelius from "@/assets/brawl/cordelius-model.png.asset.json";
import noriGadget1 from "@/assets/brawl/nori-gadget-1.png.asset.json";
import noriGadget2 from "@/assets/brawl/nori-gadget-2.png.asset.json";
import leonGadget1 from "@/assets/brawl/leon-gadget-1.png.asset.json";
import leonGadget2 from "@/assets/brawl/leon-gadget-2.png.asset.json";
import cordeliusGadget1 from "@/assets/brawl/cordelius-gadget-1.png.asset.json";
import cordeliusGadget2 from "@/assets/brawl/cordelius-gadget-2.png.asset.json";
import { ScrollTitle } from "@/components/ScrollTitle";

const BRAWLERS = [
  { name: "Nori", image: nori.url, accent: "var(--brawler-nori)", number: "01", gadgets: [{ name: "Merienda de makis", image: noriGadget1.url }, { name: "Pesca de arrastre", image: noriGadget2.url }] },
  { name: "León", image: leon.url, accent: "var(--brawler-leon)", number: "02", gadgets: [{ name: "Proyector clonador", image: leonGadget1.url }, { name: "Piruleta furtiva", image: leonGadget2.url }] },
  { name: "Cordelius", image: cordelius.url, accent: "var(--brawler-cordelius)", number: "03", gadgets: [{ name: "Replantar", image: cordeliusGadget1.url }, { name: "Champiñón venenoso", image: cordeliusGadget2.url }] },
];

export function PremiumInteractions() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".platform-card, .video-card, .tip-card, .fama-info, .fama-card, .brawler-select, .mode-card"));
    const cleanups = elements.map((element) => {
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        element.style.setProperty("--pointer-x", `${x * 100}%`);
        element.style.setProperty("--pointer-y", `${y * 100}%`);
        element.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
        element.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
      };
      const leave = () => {
        element.style.setProperty("--tilt-x", "0deg");
        element.style.setProperty("--tilt-y", "0deg");
      };
      element.addEventListener("pointermove", move, { passive: true });
      element.addEventListener("pointerleave", leave, { passive: true });
      return () => { element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", leave); };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
  return null;
}

export function AmbientLight() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 55, damping: 24, restDelta: 0.001 });
  const xA = useTransform(smooth, [0, 0.5, 1], ["-12vw", "48vw", "5vw"]);
  const yA = useTransform(smooth, [0, 0.5, 1], ["0vh", "55vh", "15vh"]);
  const xB = useTransform(smooth, [0, 0.5, 1], ["65vw", "5vw", "48vw"]);
  const rotate = useTransform(smooth, [0, 1], [0, 160]);
  return <div className="ambient-light" aria-hidden="true">
    <motion.span className="ambient-light__orb ambient-light__orb--gold" style={reduced ? {} : { x: xA, y: yA, rotate }} />
    <motion.span className="ambient-light__orb ambient-light__orb--blue" style={reduced ? {} : { x: xB, rotate }} />
  </div>;
}

export function BrawlerShowcase() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const active = BRAWLERS[selected] ?? BRAWLERS[0]!;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-35, 35]);
  const imageY = useTransform(scrollYProgress, [0, 1], [45, -45]);
  return <section id="brawlers" ref={ref} className="content-band brawler-lab" aria-label="Brawlers interactivos">
    <div className="section-inner">
      <div className="section-heading section-heading--split"><div><p className="section-kicker">Elige tu estilo</p><ScrollTitle text="Tres brawlers. Tres formas de jugar." highlightFrom={16} /></div><p>Pulsa una tarjeta para descubrir los gadgets de mis favoritos.</p></div>
      <div className="brawler-lab__grid">
        <div className="brawler-lab__list" role="group" aria-label="Selecciona un brawler">
          {BRAWLERS.map((brawler, index) => <motion.button key={brawler.name} type="button" className={`brawler-select${selected === index ? " is-active" : ""}`} style={{ "--brawler-accent": brawler.accent } as MotionStyle} onClick={() => setSelected(index)} aria-pressed={selected === index} initial={reduced ? false : { opacity: 0, x: index % 2 ? 45 : -45 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.65, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}>
            <span className="brawler-select__number">{brawler.number}</span>
            <img src={brawler.image} alt="" loading="lazy" />
            <span className="brawler-select__copy"><small>Brawler favorito</small><strong>{brawler.name}</strong><em>Ver gadgets <ArrowUpRight /></em></span>
          </motion.button>)}
        </div>
        <div className="brawler-lab__stage" style={{ "--brawler-accent": active.accent } as CSSProperties}>
          <motion.div className="brawler-lab__orbit" style={reduced ? {} : { rotate }} aria-hidden="true" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active.name} className="brawler-lab__detail" initial={reduced ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={reduced ? { opacity: 1 } : { opacity: 0, scale: 1.04 }} transition={{ duration: reduced ? 0 : 0.35 }}>
              <motion.img className="brawler-lab__hero-image" src={active.image} alt={active.name} style={reduced ? {} : { y: imageY }} />
              <div className="brawler-lab__detail-copy"><span>{active.number} / 03</span><h3>{active.name}</h3><p>Gadgets oficiales</p></div>
              <div className="brawler-lab__gadgets">{active.gadgets.map((gadget) => <div key={gadget.name}><img src={gadget.image} alt="" loading="lazy" /><span>{gadget.name}</span></div>)}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  </section>;
}

export type ChannelVideo = { title: string; date: string; platform: string; href: string; published: boolean; cover?: string };

export function NewsSection({ videos }: { videos: ChannelVideo[] }) {
  const reduced = useReducedMotion();
  return <section id="novedades" className="content-band news-section" aria-label="Novedades del canal">
    <div className="section-inner">
      <div className="section-heading section-heading--split"><div><p className="section-kicker">En el radar</p><ScrollTitle text="Novedades del canal" highlightFrom={13} /></div><p>Lo último de GAMETUIN y lo que está por llegar, sin relleno.</p></div>
      <div className="news-board">{videos.map((video, index) => <motion.article key={video.title} className={`news-item${video.published ? " news-item--live" : ""}`} initial={reduced ? false : { opacity: 0, y: 45, rotate: index % 2 ? 1.5 : -1.5 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.65, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}>
        <div className="news-item__index"><span>0{index + 1}</span>{video.published ? <Radio /> : <Sparkles />}</div>
        <div className="news-item__copy"><div className="news-item__meta"><span>{video.platform}</span><span>{video.published ? "DISPONIBLE" : "PRÓXIMAMENTE"}</span></div><h3>{video.title}</h3><p><CalendarDays /> {video.date}</p></div>
        <a href={video.href} target="_blank" rel="noopener noreferrer" aria-label={`${video.published ? "Ver" : "Visitar"}: ${video.title}`}>{video.published ? "Ver ahora" : "Ir al canal"}<ArrowUpRight /></a>
      </motion.article>)}</div>
    </div>
  </section>;
}

const MODES = [
  { name: "Atrapagemas", copy: "Reúne 10 gemas y mantén la cuenta atrás para ganar.", note: "Control del centro", Icon: Gem, accent: "var(--accent)" },
  { name: "Balón Brawl", copy: "Marca dos goles antes que el equipo rival.", note: "Pases y posición", Icon: CircleDot, accent: "var(--brawler-leon)" },
  { name: "Supervivencia", copy: "Explora el mapa y resiste hasta el final.", note: "Cada decisión cuenta", Icon: Shield, accent: "var(--chart-3)" },
  { name: "Atraco", copy: "Protege tu caja fuerte y ataca la del rival.", note: "Ataque y defensa", Icon: Box, accent: "var(--primary)" },
];

export function ModesSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const active = MODES[selected] ?? MODES[0]!;
  const ActiveIcon = active.Icon;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const deckRotate = useTransform(scrollYProgress, [0, 1], [-5, 5]);
  const deckScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1.04, 0.94]);
  return <section id="modos" ref={ref} className="content-band modes-section" aria-label="Modos de juego de Brawl Stars">
    <div className="section-inner modes-section__inner">
      <div className="modes-section__copy"><p className="section-kicker">La arena cambia</p><ScrollTitle text="Un modo. Una nueva estrategia." highlightFrom={9} /><p>Cuatro formas de jugar, cuatro objetivos distintos. Elige uno para explorarlo.</p>
        <div className="modes-section__active" aria-live="polite"><AnimatePresence mode="wait" initial={false}><motion.div key={active.name} initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 1 } : { opacity: 0, y: -12 }} transition={{ duration: reduced ? 0 : 0.3 }}><ActiveIcon /><span>{active.note}</span><h3>{active.name}</h3><p>{active.copy}</p></motion.div></AnimatePresence></div>
      </div>
      <motion.div className="mode-deck" style={reduced ? {} : { rotate: deckRotate, scale: deckScale }}>{MODES.map(({ name, Icon, accent }, index) => <button type="button" key={name} className={`mode-card${selected === index ? " is-active" : ""}`} style={{ "--mode-accent": accent, "--mode-index": index } as CSSProperties} onClick={() => setSelected(index)} aria-pressed={selected === index}><span>0{index + 1}</span><Icon /><strong>{name}</strong><small>{selected === index ? "SELECCIONADO" : "EXPLORAR"}</small></button>)}</motion.div>
    </div>
    <div className="modes-section__watermark" aria-hidden="true"><Gamepad2 /><Swords /></div>
  </section>;
}
