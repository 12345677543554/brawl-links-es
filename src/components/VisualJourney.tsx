import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowLeft, ArrowDown, Gem, Circle, Sparkles, Pause, Play, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import arena from "@/assets/scroll-arena.jpg";
import nori from "@/assets/brawl/nori-official.png.asset.json";
import leon from "@/assets/brawl/leon-model.png.asset.json";
import cordelius from "@/assets/brawl/cordelius-model.png.asset.json";

const CHAPTERS = ["El mundo", "El equipo", "La celebración"];
const BRAWLERS = [
  { name: "Nori", image: nori.url, caption: "Un toque de color y mucha personalidad." },
  { name: "León", image: leon.url, caption: "La sudadera más reconocible del equipo." },
  { name: "Cordelius", image: cordelius.url, caption: "Una visita al lado más fantástico de este universo." },
];

export function VisualJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [selected, setSelected] = useState(1);
  const [mode, setMode] = useState("Atrapagemas");
  const still = reduced || paused;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 75, damping: 28, restDelta: .001 });
  const rotate = useTransform(smooth, [0, .5, 1], [-2, 2, -1]);
  const pan = useTransform(smooth, [0, .5, 1], ["3%", "-3%", "1%"]);
  const zoom = useTransform(smooth, [0, .5, 1], [1.12, 1.2, 1.12]);
  const characterY = useTransform(smooth, [0, 1], [24, -24]);
  useMotionValueEvent(scrollYProgress, "change", (p) => setChapter(Math.min(2, Math.floor(p * 3))));

  const jump = (index: number) => {
    const el = ref.current;
    if (!el) return;
    const distance = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + distance * (index === 0 ? 0 : (index + .45) / 3), behavior: still ? "instant" : "smooth" });
  };

  return <main className={`journey${still ? " journey--still" : ""}`}>
    <header className="journey-nav">
      <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft /><span>GAMETUIN</span></Link></Button>
      <span className="journey-demo-label">HISTORIA VISUAL / DEMO</span>
      <Button variant="outline" size="icon" onClick={() => setPaused(!paused)} aria-label={paused ? "Activar movimiento" : "Pausar movimiento"} title={paused ? "Activar movimiento" : "Pausar movimiento"}>{paused ? <Play /> : <Pause />}</Button>
    </header>

    <div ref={ref} className="journey-scroll">
      <div className="journey-stage">
        <motion.div className="journey-landscape" style={still ? {} : { rotate, x: pan, scale: zoom }} aria-hidden="true">
          <img src={arena} width={1536} height={1024} alt="" />
        </motion.div>
        <div className="journey-shade" />
        <span className="journey-edition">GAMETUIN PRESENTA</span>

        <section className="journey-chapter journey-intro" hidden={!still && chapter !== 0} aria-label="El mundo">
          <div className="journey-copy">
            <span className="journey-eyebrow">01 / UN MUNDO POR DESCUBRIR</span>
            <h1>Brawl Stars<span>A todo color.</span></h1>
            <p>Un paseo entre gemas, mapas y personajes. Hoy, la protagonista es la imaginación.</p>
            <div className="journey-modes" aria-label="Modo de juego">
              {[{ name: "Atrapagemas", Icon: Gem }, { name: "Balón Brawl", Icon: Circle }].map(({ name, Icon }) => <Button key={name} variant={mode === name ? "default" : "outline"} aria-pressed={mode === name} onClick={() => setMode(name)}><Icon />{name}</Button>)}
            </div>
            <p className="journey-mode-copy">{mode === "Atrapagemas" ? "Gemas brillantes y escenarios llenos de color." : "Un balón, dos porterías y un mapa por recorrer."}</p>
          </div>
          <motion.img className="journey-guide" src={leon.url} alt="León, con su sudadera verde" width={440} height={540} style={still ? {} : { y: characterY }} />
          <Button className="journey-next" variant="ghost" onClick={() => jump(1)}>El equipo <ArrowDown /></Button>
        </section>

        <section className="journey-chapter journey-team" hidden={!still && chapter !== 1} aria-label="El equipo">
          <div className="journey-copy"><span className="journey-eyebrow">02 / CADA UNO, SU ESTILO</span><h2>Un trío.<br /><span>Mil historias.</span></h2><p>{BRAWLERS[selected]?.caption}</p></div>
          <div className="journey-brawlers">
            {BRAWLERS.map((brawler, i) => <div key={brawler.name} className={`journey-brawler${selected === i ? " journey-brawler--selected" : ""}`}>
              <motion.img src={brawler.image} alt={brawler.name} width={300} height={400} loading="lazy" animate={{ y: selected === i ? -12 : 0, scale: selected === i ? 1.06 : .9 }} transition={{ duration: still ? 0 : .35 }} />
              <Button variant={selected === i ? "default" : "outline"} onClick={() => setSelected(i)} aria-pressed={selected === i}>{brawler.name}</Button>
            </div>)}
          </div>
          <Button className="journey-next" variant="ghost" onClick={() => jump(2)}>La celebración <ArrowDown /></Button>
        </section>

        <section className="journey-chapter journey-finale" hidden={!still && chapter !== 2} aria-label="La celebración">
          <div className="journey-confetti" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i}>✦</span>)}</div>
          <div className="journey-copy"><span className="journey-eyebrow">03 / LA FIESTA ES EL FINAL</span><Sparkles className="journey-star" /><h2>Que siga<br /><span>la aventura.</span></h2><p>Colores, personajes y momentos para compartir en la comunidad de GAMETUIN.</p><Button asChild size="lg"><Link to="/">Volver a GAMETUIN <ArrowRight /></Link></Button></div>
          <span className="journey-finale-note">Escena creativa · No anuncia un evento oficial</span>
        </section>

        {!still && <nav className="journey-chapters" aria-label="Capítulos de la historia">{CHAPTERS.map((name, i) => <Button key={name} variant="ghost" aria-current={chapter === i ? "step" : undefined} onClick={() => jump(i)}><span>0{i + 1}</span><span>{name}</span></Button>)}</nav>}
        {!still && <div className="journey-progress" aria-hidden="true"><motion.div style={{ scaleX: scrollYProgress }} /></div>}
      </div>
    </div>
    <footer className="journey-footer"><span>GAMETUIN / FIN DE LA DEMO</span><Button variant="ghost" onClick={() => jump(0)}>Volver al principio <ArrowRight /></Button></footer>
  </main>;
}