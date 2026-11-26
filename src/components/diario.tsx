import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  Bold,
  ChevronRight,
  Code,
  Italic,
  Lock,
  Strikethrough,
  Underline,
} from "lucide-react";

const MAR_TEXT = `M-ira que alaedina nunca se olvido de ella.
A-laedine siempre quiso un futuro con ella.
R-esulta imposible que Alaedine olvide a mar.

Alaedine es gay, pero quiere a Mar
Alaedine quiere que mar sea su futura esposa
Alaedine no supera a Mar
La vida de Alaedine se basa en Mar`;

const DENIALS = [
  "Bloqueado permanentemente.",
  "Ni la negrita. Ni Mar. Nada.",
  "El candado ha visto el dedo y ha dicho que no.",
  "Ya está guardado solo. Tú no haces falta.",
  "Esa frase es de Alaedine. No se presta.",
  "Borrar a Mar deja el archivo en blanco. Prohibido.",
];

type Story = "ambas" | "jordi" | "alae";

type Chapter = {
  id: string;
  story: Story;
  group: string;
  label: string;
  kicker: string;
  title: string;
};

const CHAPTERS: Chapter[] = [
  {
    id: "editor",
    story: "alae",
    group: "Alaedine + Mar",
    label: "Texto Mar",
    kicker: "Documento original",
    title: "Lo que había escrito. Literal.",
  },
  {
    id: "portada",
    story: "ambas",
    group: "Archivo",
    label: "Las dos",
    kicker: "Solo lectura",
    title: "Dos historias. Un candado.",
  },
  {
    id: "jordi",
    story: "jordi",
    group: "Nora + Jordi",
    label: "Jordi",
    kicker: "Expediente 01",
    title: "Este es Jordi. No es Mar.",
  },
  {
    id: "nora",
    story: "jordi",
    group: "Nora + Jordi",
    label: "Nora",
    kicker: "Expediente 01",
    title: "Nora era el proyecto.",
  },
  {
    id: "principio",
    story: "jordi",
    group: "Nora + Jordi",
    label: "El principio",
    kicker: "Cómo empezó",
    title: "Ella hablaba. Él decía ah.",
  },
  {
    id: "acro-nora",
    story: "jordi",
    group: "Nora + Jordi",
    label: "Acróstico",
    kicker: "N · O · R · A",
    title: "El nombre, a la fuerza.",
  },
  {
    id: "mensajes",
    story: "jordi",
    group: "Nora + Jordi",
    label: "Mensajes",
    kicker: "Pruebas",
    title: "Nora archivaba cada ah.",
  },
  {
    id: "millon",
    story: "jordi",
    group: "Nora + Jordi",
    label: "El millón",
    kicker: "Presupuesto",
    title: "Un proyecto del millón.",
  },
  {
    id: "dejo",
    story: "jordi",
    group: "Nora + Jordi",
    label: "La dejó",
    kicker: "Cierre",
    title: "Jordi la dejó. Ya está.",
  },
  {
    id: "veredicto-jordi",
    story: "jordi",
    group: "Nora + Jordi",
    label: "Cerrado",
    kicker: "Veredicto",
    title: "Ella cobra. Él se queda.",
  },
  {
    id: "alae",
    story: "alae",
    group: "Alaedine + Mar",
    label: "Alaedine",
    kicker: "Expediente 02",
    title: "Alae en la foto. Alaedine en el texto.",
  },
  {
    id: "mar",
    story: "alae",
    group: "Alaedine + Mar",
    label: "Mar",
    kicker: "Expediente 02",
    title: "Mar no ha entregado nada.",
  },
  {
    id: "chat-mar",
    story: "alae",
    group: "Alaedine + Mar",
    label: "Chat mudo",
    kicker: "Bandeja",
    title: "Un chat de una sola persona.",
  },
  {
    id: "acro-mar",
    story: "alae",
    group: "Alaedine + Mar",
    label: "M · A · R",
    kicker: "Acróstico",
    title: "Otra vez las mismas tres.",
  },
  {
    id: "frases",
    story: "alae",
    group: "Alaedine + Mar",
    label: "No se borra",
    kicker: "Candado",
    title: "Frases que no salen.",
  },
  {
    id: "no-supera",
    story: "alae",
    group: "Alaedine + Mar",
    label: "No supera",
    kicker: "Estado",
    title: "El medidor no se mueve.",
  },
  {
    id: "esposa",
    story: "alae",
    group: "Alaedine + Mar",
    label: "Esposa",
    kicker: "Cargo",
    title: "Futura esposa, firma pendiente.",
  },
  {
    id: "traduccion",
    story: "ambas",
    group: "Archivo",
    label: "Traducción",
    kicker: "Idiomas",
    title: "Lo que dijeron y lo que era.",
  },
  {
    id: "cronologia",
    story: "ambas",
    group: "Archivo",
    label: "Cronología",
    kicker: "Orden",
    title: "Primero Nora. Luego Mar. Siempre.",
  },
  {
    id: "comparativa",
    story: "ambas",
    group: "Archivo",
    label: "Las dos",
    kicker: "Tabla",
    title: "Misma carpeta. Distinto final.",
  },
  {
    id: "cierre",
    story: "ambas",
    group: "Archivo",
    label: "Archivo",
    kicker: "Fin",
    title: "Hasta aquí se puede leer.",
  },
];

const LOCKED_LINES = [
  "Alaedine es gay, pero quiere a Mar",
  "Alaedine quiere que mar sea su futura esposa",
  "Alaedine no supera a Mar",
  "La vida de Alaedine se basa en Mar",
  "Si quitas a Mar, el documento se queda vacío y Alaedine también.",
  "El candado no protege el texto. Protege a Alaedine de quedarse sin texto.",
  "Mar no tiene que hacer nada. Ese es el capítulo entero.",
  "Siguiente Mar no cambia de persona. Cambia de frase.",
];

const COMPARE = [
  ["Estado", "Separados", "Bloqueado permanentemente"],
  ["Quién escribió", "Nora, casi todo", "Alaedine, todo"],
  ["La otra persona", "Se hizo modelo", "No contesta"],
  ["Final", "Jordi la dejó", "No hay final"],
  ["Valor", "Proyecto del millón", "Cero por ciento superado"],
  ["Postura", "Brazos cruzados", "Sonrisa de sí"],
  ["Botón", "Ninguno. Ya se bajó", "Siguiente Mar"],
  ["¿Se puede borrar?", "Esta sí, porque acabó", "No"],
];

const BEATS: { story: Story; text: string }[] = [
  { story: "jordi", text: "Nora saluda. Jordi dice ah. Empieza el malentendido." },
  { story: "jordi", text: "Nora llama a eso relación. Jordi no recurre. En su idioma, no recurrir es un ramo." },
  { story: "jordi", text: "Nora ya es un proyecto. Todavía no sabe que es del millón." },
  { story: "jordi", text: "Jordi dice ya está. Luego dice lo dejo. Fin de la pareja. Corto, como él." },
  { story: "jordi", text: "Nora se hace modelo. El proyecto cobra. Jordi se queda con la valla." },
  { story: "alae", text: "Alaedine abre un editor y escribe la M de Mar." },
  { story: "alae", text: "Escribe la A y la R. Ya está el nombre. Ya está el problema." },
  { story: "alae", text: "Añade futura esposa. Nadie le pide que lo baje." },
  { story: "alae", text: "Alguien intenta borrar. El candado dice que no. Hoy sigue diciendo que no." },
  { story: "alae", text: "Alaedine no supera a Mar. La vida de Alaedine se basa en Mar. Punto y seguido, nunca punto final." },
];

function wordsOf(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function Portrait({
  src,
  alt,
  name,
  file,
  letter,
}: {
  src?: string;
  alt: string;
  name: string;
  file: string;
  letter?: string;
}) {
  return (
    <div className="flex w-full flex-col sm:w-56 sm:shrink-0">
      {src ? (
        <img
          src={src}
          alt={alt}
          className="aspect-3/4 w-full rounded-2xl border border-line object-cover object-top"
        />
      ) : (
        <div className="flex aspect-3/4 w-full items-center justify-center rounded-2xl border border-line bg-canvas font-serif text-6xl text-ink">
          {letter}
        </div>
      )}
      <p className="mt-3 font-serif text-2xl leading-none">{name}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted">{file}</p>
    </div>
  );
}

function Inventory({ items }: { items: string[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <li key={item} className="py-2.5">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Bubble({ side, name, text }: { side: "l" | "r"; name: string; text: string }) {
  const mine = side === "l";
  return (
    <div className={mine ? "flex justify-start" : "flex justify-end"}>
      <div
        className={`max-w-xs rounded-2xl px-4 py-3 sm:max-w-md ${
          mine ? "border border-line bg-paper" : "bg-canvas"
        }`}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">{name}</p>
        <p className="mt-1 leading-normal">{text}</p>
      </div>
    </div>
  );
}

function Acrostic({ rows }: { rows: { letter: string; rest: string }[] }) {
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.letter + row.rest} className="flex gap-3">
          <span className="w-10 shrink-0 font-serif text-4xl leading-none text-accent">{row.letter}</span>
          <p className="pt-1 leading-normal">{row.rest}</p>
        </li>
      ))}
    </ul>
  );
}

function Meter({ value, label }: { value: 0 | 100; label: string }) {
  return (
    <div>
      <div
        className="h-2 overflow-hidden rounded-full bg-canvas"
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className={`h-full bg-accent ${value === 100 ? "w-full" : "w-0"}`} />
      </div>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </div>
  );
}

function Row({ k, a, b }: { k: string; a: string; b: string }) {
  return (
    <div className="grid gap-1 border-t border-line py-3 sm:grid-cols-3 sm:gap-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">{k}</p>
      <p>
        <span className="text-muted sm:hidden">Nora + Jordi: </span>
        {a}
      </p>
      <p>
        <span className="text-muted sm:hidden">Alaedine + Mar: </span>
        {b}
      </p>
    </div>
  );
}

export function Diario() {
  const [filter, setFilter] = useState<Story | "todas">("todas");
  const [current, setCurrent] = useState("editor");
  const [attempts, setAttempts] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [openVerdict, setOpenVerdict] = useState(false);
  const timer = useRef<number | null>(null);

  const words = wordsOf(MAR_TEXT);
  const chars = MAR_TEXT.length;

  const visible = useMemo(
    () => CHAPTERS.filter((chapter) => filter === "todas" || chapter.story === "ambas" || chapter.story === filter),
    [filter],
  );

  useEffect(() => {
    const nodes = visible
      .map((chapter) => document.getElementById(chapter.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit?.target.id) setCurrent(hit.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [visible]);

  function deny(message?: string) {
    setAttempts((count) => count + 1);
    setToast(message ?? DENIALS[Math.floor(Math.random() * DENIALS.length)]);
    setShake(true);
    window.setTimeout(() => setShake(false), 280);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2400);
  }

  function go(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setCurrent(id);
  }

  function goNext(fromId?: string) {
    const id = fromId ?? current;
    const index = Math.max(0, visible.findIndex((chapter) => chapter.id === id));
    const next = visible[(index + 1) % visible.length];
    if (next) go(next.id);
  }

  function blockKeys(event: KeyboardEvent<HTMLDivElement>) {
    const allowed = ["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];
    if (allowed.includes(event.key)) return;
    if ((event.metaKey || event.ctrlKey) && (event.key === "c" || event.key === "a")) return;
    event.preventDefault();
    deny();
  }

  const indexInView = Math.max(0, visible.findIndex((chapter) => chapter.id === current));
  const upcoming = visible[(indexInView + 1) % visible.length];
  const atEnd = indexInView === visible.length - 1;
  const nextLabel = atEnd
    ? "Volver al principio"
    : upcoming?.story === "alae"
      ? "Siguiente Mar"
      : upcoming?.story === "jordi"
        ? "Siguiente Jordi"
        : "Siguiente";

  let lastGroup = "";

  return (
    <main className="min-h-screen bg-canvas px-4 py-5 text-ink sm:px-6 sm:py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 md:flex-row md:items-start">
        <aside className="side-scroll md:sticky md:top-4 md:w-48 md:shrink-0">
          <p className="font-serif text-3xl leading-none">Bloqueado</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted">Archivo permanente</p>
          <div role="group" aria-label="Filtrar historias" className="mt-4 flex gap-2 overflow-x-auto md:flex-col">
            {(
              [
                ["todas", "Las dos"],
                ["jordi", "Nora + Jordi"],
                ["alae", "Alaedine + Mar"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => {
                  setFilter(id);
                  const first = CHAPTERS.find(
                    (chapter) => id === "todas" || chapter.story === "ambas" || chapter.story === id,
                  );
                  if (first) window.setTimeout(() => go(first.id), 40);
                }}
                className={`min-h-11 shrink-0 rounded-full px-3 text-left text-sm font-medium md:w-full ${
                  filter === id ? "bg-ink text-paper" : "border border-line bg-paper text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <nav aria-label="Apartados" className="mt-3 flex gap-2 overflow-x-auto pb-1 md:mt-4 md:flex-col md:overflow-visible">
            {visible.map((chapter) => {
              const showGroup = chapter.group !== lastGroup;
              lastGroup = chapter.group;
              return (
                <div key={chapter.id} className="contents md:block">
                  {showGroup ? (
                    <p className="mb-1 mt-3 hidden text-xs font-semibold uppercase tracking-widest text-muted first:mt-0 md:block">
                      {chapter.group}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => go(chapter.id)}
                    aria-current={current === chapter.id ? "true" : undefined}
                    className={`min-h-11 shrink-0 rounded-full px-3 text-left text-sm md:w-full md:rounded-lg ${
                      current === chapter.id
                        ? "bg-ink text-paper"
                        : "border border-line bg-paper text-ink md:border-transparent md:bg-transparent md:text-muted"
                    }`}
                  >
                    {chapter.label}
                  </button>
                </div>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <article className={`rounded-2xl border-2 border-line bg-paper ${shake ? "shake" : ""}`}>
            <header className="sticky top-0 z-20 rounded-t-2xl border-b border-line bg-paper">
              <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => go(visible[0]?.id ?? "editor")}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-medium"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                  Volver
                </button>
                <h1 className="flex-1 text-center font-serif text-lg leading-tight sm:text-2xl">Editor de texto</h1>
                <p className="w-20 shrink-0 text-right text-xs leading-tight text-muted">
                  <span className="block font-semibold text-ink">{words} palabras</span>
                  {chars} car. · Mar
                </p>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto px-3 pb-3">
                {[
                  [Bold, "Negrita"],
                  [Italic, "Cursiva"],
                  [Underline, "Subrayado"],
                  [Strikethrough, "Tachado"],
                ].map(([Icon, name]) => (
                  <button
                    key={name as string}
                    type="button"
                    aria-label={name as string}
                    onClick={() => deny(`La ${String(name).toLowerCase()} también está bloqueada.`)}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-ink"
                  >
                    <Icon className="size-4" aria-hidden />
                  </button>
                ))}
                <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden />
                <button
                  type="button"
                  aria-label="Código"
                  onClick={() => deny("Ni código. Esto no se programa, se sufre.")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg"
                >
                  <Code className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Bloqueado permanentemente"
                  onClick={() => deny("Más bloqueado no se puede. O sí: ahora también el botón.")}
                  className="ml-auto inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-line text-accent"
                >
                  <Lock className="size-4" aria-hidden />
                </button>
              </div>
              {toast ? (
                <p role="status" className="border-t border-line px-4 py-2 text-sm font-medium text-accent">
                  {toast}
                </p>
              ) : null}
            </header>

            <div className="px-4 sm:px-8">
              {visible.map((chapter, index) => (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  className={`scroll-mt-36 ${index === 0 ? "py-5" : "border-t border-line py-10"}`}
                >
                  {chapter.id !== "editor" ? (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                        {String(index + 1).padStart(2, "0")} · {chapter.kicker}
                      </p>
                      <h2 className="mt-2 max-w-xl font-serif text-3xl leading-tight sm:text-4xl">{chapter.title}</h2>
                    </>
                  ) : null}
                  <div className={chapter.id === "editor" ? "space-y-4" : "mt-5 space-y-4 leading-normal"}>
                    {chapter.id === "editor" ? (
                      <>
                        <div
                          role="textbox"
                          aria-readonly="true"
                          aria-label="Texto bloqueado de Alaedine sobre Mar"
                          tabIndex={0}
                          onKeyDown={blockKeys}
                          onPaste={(event) => {
                            event.preventDefault();
                            deny();
                          }}
                          onCut={(event) => {
                            event.preventDefault();
                            deny();
                          }}
                          className="whitespace-pre-wrap font-serif text-lg leading-normal outline-none"
                        >
                          {MAR_TEXT}
                        </div>
                        <p className="text-sm text-muted">
                          El pantallazo decía 47 palabras y 278 caracteres. El archivo ha contado {words} y {chars}.
                          Alaedine no coincide ni con su propio contador.
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-xs font-semibold uppercase tracking-widest text-muted">
                          <span className="inline-flex items-center gap-2">
                            <span className="size-2 rounded-full bg-accent" aria-hidden />
                            Guardado automático
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <Lock className="size-3.5" aria-hidden />
                            Bloqueado permanentemente
                          </span>
                          <button
                            type="button"
                            onClick={() => deny("Guardar no. Ya se guarda solo, y solo a Mar.")}
                            className="ml-auto min-h-11 text-sm font-medium normal-case tracking-normal text-muted"
                          >
                            Guardar
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => goNext("editor")}
                          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-accent text-lg font-semibold text-paper"
                        >
                          Siguiente Mar
                          <ChevronRight className="size-5" aria-hidden />
                        </button>
                      </>
                    ) : null}

                    {chapter.id === "portada" ? (
                      <>
                        <p>
                          Has pulsado Siguiente Mar, o has seguido leyendo, que es casi lo mismo. El archivo tiene dos
                          historias y solo una se puede contar en pasado.
                        </p>
                        <p>
                          Nora y Jordi se separaron porque Jordi la dejó. Ella era un proyecto del millón: se hizo
                          modelo. El proyecto salió. La pareja no.
                        </p>
                        <p>
                          Alaedine y Mar no se separan, porque no se puede. El texto de arriba está bloqueado. Mar sale
                          en todas las frases. Alaedine no supera ni una.
                        </p>
                        <p className="text-sm text-muted">
                          Las fotos son las que hay: la primera es Jordi, la segunda es Alae. Nora y Mar no salen. El
                          archivo trabaja con lo que le dan y opina con lo que le sobra.
                        </p>
                      </>
                    ) : null}

                    {chapter.id === "jordi" ? (
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <Portrait
                          src="/jordi.png"
                          alt="Jordi con los brazos cruzados, sudadera blanca, delante de una valla gris"
                          name="Jordi"
                          file="Foto 01 · la valla"
                        />
                        <div className="min-w-0 flex-1 space-y-4">
                          <p>
                            Si el botón decía Siguiente Mar y has caído aquí, es correcto. Mar no está. Jordi sí. Le
                            pasa a mucha gente, sobre todo a Nora.
                          </p>
                          <p>
                            Está delante de una valla. La valla es gris. Él, de humor, también. Lleva un AirPod. El
                            otro oído está libre y aun así no entra nadie.
                          </p>
                          <p>
                            Los brazos cruzados no son una pose de la foto. Son el idioma. El archivo lo ficha así y no
                            piensa volver a abrir la ficha.
                          </p>
                          <Inventory
                            items={[
                              "1 flequillo recto, sin negociación",
                              "1 sudadera blanca, cremallera a media asta",
                              "1 AirPod visible. El otro, misterio",
                              "2 brazos cruzados. No se alquilan",
                              "0 sonrisas en el expediente",
                              "1 valla de fondo, gris y fiel",
                            ]}
                          />
                        </div>
                      </div>
                    ) : null}

                    {chapter.id === "nora" ? (
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <Portrait letter="N" alt="Inicial de Nora" name="Nora" file="Sin foto · con futuro" />
                        <div className="space-y-4">
                          <p>
                            Nora no posa aquí. Nora posa fuera, que es donde se cobra un proyecto del millón. En este
                            documento solo queda la inicial, que ya es más de lo que dejó Jordi.
                          </p>
                          <p>
                            Ella puso la cara, el tiempo y el futuro. Él puso los brazos cruzados. Los brazos no
                            cotizan. Ella sí.
                          </p>
                          <p>
                            Cuando él se fue, no se fue un imperio. Se fue un chico de la valla. El millón se quedó con
                            ella, porque el millón era ella.
                          </p>
                          <Meter value={100} label="100% modelo. 0% Jordi. El proyecto, cumplido." />
                        </div>
                      </div>
                    ) : null}

                    {chapter.id === "principio" ? (
                      <>
                        <p>Nora hablaba primero. Siempre. Jordi contestaba «ah». Nora lo traducía a «te quiero» sin permiso del idioma.</p>
                        <p>Un día Nora dijo que eran algo. Jordi no dijo que no. En su ficha, no decir que no cuenta como ramo. El ramo era barato.</p>
                        <p>Ella ya estaba haciendo planes. Él ya estaba haciendo la misma cara de la foto. Las dos cosas ocurrieron a la vez, que es lo más juntos que estuvieron.</p>
                        <p>Nora creyó que los brazos se iban a descruzar en algún capítulo. El capítulo no llegó. Los brazos siguen en la misma página.</p>
                      </>
                    ) : null}

                    {chapter.id === "acro-nora" ? (
                      <>
                        <p className="text-sm text-muted">Estilo del otro expediente: letra, guion, y la frase que le da la gana.</p>
                        <Acrostic
                          rows={[
                            { letter: "N", rest: "ora puso el proyecto entero. Sin socios. Sin Jordi en el capital." },
                            { letter: "O", rest: "bvio que él iba a contestar tarde. Contestó «ah». Llega tarde hasta el ah." },
                            { letter: "R", rest: "esulta que la dejó. Así de corto. Así de Jordi." },
                            { letter: "A", rest: "l final ella valía un millón y él seguía valiendo una valla." },
                          ]}
                        />
                      </>
                    ) : null}

                    {chapter.id === "mensajes" ? (
                      <>
                        <div className="space-y-3">
                          <Bubble side="l" name="Nora" text="jordi" />
                          <Bubble side="r" name="Jordi" text="qué" />
                          <Bubble side="l" name="Nora" text="nada, que te quiero" />
                          <Bubble side="r" name="Jordi" text="ah" />
                          <Bubble side="l" name="Nora" text="ah ¿sí?" />
                          <Bubble side="r" name="Jordi" text="no he dicho sí. he dicho ah" />
                          <Bubble side="l" name="Nora" text="lo guardo como sí" />
                          <Bubble side="r" name="Jordi" text="…" />
                          <Bubble side="l" name="Nora" text="los puntos también son un sí" />
                          <Bubble side="r" name="Jordi" text="vale ya" />
                          <Bubble side="l" name="Nora" text="VALE YA es un sí grande" />
                        </div>
                        <p className="text-sm text-muted">
                          Nora archivaba cada «ah» en la carpeta de pruebas de amor. La carpeta pesaba. Las pruebas, no.
                        </p>
                      </>
                    ) : null}

                    {chapter.id === "millon" ? (
                      <>
                        <p>
                          Nora no era la novia de un chico con los brazos cruzados. Nora era un proyecto. Presupuesto:
                          un millón. Inversores: ella sola.
                        </p>
                        <Inventory
                          items={[
                            "Presupuesto: un millón. No es una forma de hablar. Es la ficha.",
                            "Quién lo puso: Nora.",
                            "Quién figuraba al lado: Jordi, como nombre, no como inversor.",
                            "Entrega: hacerse modelo.",
                            "Estado de la entrega: hecho.",
                            "Estado de Jordi: se bajó antes del estreno.",
                          ]}
                        />
                        <p>
                          El proyecto no le manda un mensaje. Los proyectos del millón no persiguen a una valla. Se
                          hacen modelo y siguen.
                        </p>
                      </>
                    ) : null}

                    {chapter.id === "dejo" ? (
                      <>
                        <div className="mb-8 flex justify-end pt-1">
                          <span className="stamp text-sm">Separados</span>
                        </div>
                        <div className="space-y-3">
                          <Bubble side="r" name="Jordi" text="oye" />
                          <Bubble side="l" name="Nora" text="dime" />
                          <Bubble side="r" name="Jordi" text="ya está" />
                          <Bubble side="l" name="Nora" text="¿el qué?" />
                          <Bubble side="r" name="Jordi" text="esto" />
                          <Bubble side="l" name="Nora" text="¿esto qué es?" />
                          <Bubble side="r" name="Jordi" text="que lo dejo" />
                          <Bubble side="l" name="Nora" text="pero si el proyecto iba bien" />
                          <Bubble side="r" name="Jordi" text="el proyecto sí. yo no" />
                          <Bubble side="r" name="Jordi" text="te va a ir bien. literal." />
                        </div>
                        <p>
                          No hubo carta. Hubo un «ya está». Nora no se quedó en mil pedazos. Se quedó en un millón,
                          entera, y se hizo modelo.
                        </p>
                        <p>
                          Él volvió a cruzar los brazos. Es su manera de cerrar un capítulo y también una cremallera.
                          La valla no preguntó. Por eso se llevan bien.
                        </p>
                      </>
                    ) : null}

                    {chapter.id === "veredicto-jordi" ? (
                      <>
                        <p>Relación: cerrada. La cerró él. «Lo dejo». Literal. El archivo no le busca atenuantes.</p>
                        <p>
                          Nora: modelo. Proyecto cumplido. Si vuelve a pasar por esta página, que pase de largo. Ya no
                          cabe en un editor. Cabe en una campaña.
                        </p>
                        <p>
                          Jordi: expediente quieto. Valla gris. AirPod. Flequillo. Brazos. Fin. No se le guarda la
                          silla.
                        </p>
                      </>
                    ) : null}

                    {chapter.id === "alae" ? (
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <Portrait
                          src="/alae.png"
                          alt="Alaedine sonriendo, chaqueta negra, en la calle"
                          name="Alaedine"
                          file="Foto 02 · Alae"
                        />
                        <div className="min-w-0 flex-1 space-y-4">
                          <p>
                            En la calle, Alae. En el texto, Alaedine. En el documento, la misma persona con la
                            cremallera subida y Mar sin subir.
                          </p>
                          <p>
                            Sonríe como si Mar ya hubiera leído esto. Mar no lo ha leído. Él sonríe igual. El archivo
                            anota la sonrisa como un sí que todavía no ha votado nadie más.
                          </p>
                          <Inventory
                            items={[
                              "1 sonrisa con todos los dientes presentados",
                              "1 cremallera. Medio cerrada, como el tema",
                              "1 Mar en la cabeza, permanente",
                              "0 fotos de Mar. 0 firmas de Mar",
                              "1 futuro escrito sin consultar al futuro",
                              "Ganas de esposa: sí. Superación: no",
                            ]}
                          />
                        </div>
                      </div>
                    ) : null}

                    {chapter.id === "mar" ? (
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <Portrait letter="M" alt="Inicial de Mar" name="Mar" file="Sin foto · en todas las frases" />
                        <div className="space-y-4">
                          <p>Mar no ha entregado foto, frase ni firma. Aun así ocupa el documento entero.</p>
                          <p>
                            Según Alaedine, Mar es el futuro, la esposa y la vida. Según Mar, no hay declaración. El
                            archivo deja el hueco. Alaedine lo llena. Siempre. Aunque el hueco diga que no.
                          </p>
                          <p>
                            El botón naranja se llama Siguiente Mar porque el archivo ya no sabe decir otra cosa. Es un
                            poco el problema y un poco el título.
                          </p>
                        </div>
                      </div>
                    ) : null}

                    {chapter.id === "chat-mar" ? (
                      <>
                        <div className="space-y-3">
                          <Bubble side="l" name="Alaedine" text="mar" />
                          <Bubble side="l" name="Alaedine" text="soy yo" />
                          <Bubble side="l" name="Alaedine" text="la del futuro. o sea tú, cuando puedas" />
                          <Bubble side="l" name="Alaedine" text="no hace falta que contestes. ya lo he escrito yo" />
                          <Bubble side="l" name="Alaedine" text="futura esposa queda bien en una frase. pruébalo" />
                          <p className="text-center text-sm text-muted">Mar está escribiendo…</p>
                        </div>
                        <p>Lleva «escribiendo» desde la primera línea. No va a enviar. Alaedine espera igual, que es su deporte.</p>
                      </>
                    ) : null}

                    {chapter.id === "acro-mar" ? (
                      <>
                        <p className="text-sm text-muted">
                          Las mismas frases del editor. Otra vez. Faltas incluidas. Alaedine no se cansa y el archivo
                          tiene prohibido corregir.
                        </p>
                        <Acrostic
                          rows={[
                            { letter: "M", rest: "ira que alaedina nunca se olvido de ella." },
                            { letter: "A", rest: "laedine siempre quiso un futuro con ella." },
                            { letter: "R", rest: "esulta imposible que Alaedine olvide a mar." },
                          ]}
                        />
                      </>
                    ) : null}

                    {chapter.id === "frases" ? (
                      <>
                        <p>Pulsa borrar. A ver qué pasa. Pista: no pasa.</p>
                        <div>
                          {LOCKED_LINES.map((line) => (
                            <div key={line} className="flex items-start gap-3 border-t border-line py-1">
                              <Lock className="mt-3 size-4 shrink-0 text-accent" aria-hidden />
                              <p className="flex-1 py-2 leading-normal">{line}</p>
                              <button
                                type="button"
                                onClick={() => deny("Permanente. Esa frase se queda, con Mar dentro.")}
                                className="min-h-11 shrink-0 px-1 text-sm text-muted"
                              >
                                Borrar
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}

                    {chapter.id === "no-supera" ? (
                      <>
                        <Meter value={0} label="0%. Alaedine no supera a Mar. No es una opinión. Es el estado." />
                        <p>
                          Superar sería cerrar el editor. El editor sigue abierto en esta misma página. Luego no ha
                          superado nada, salvo el número de veces que lo intenta.
                        </p>
                        <p>
                          La vida de Alaedine se basa en Mar. Si se basa en Mar, no puede irse de Mar. Es geometría, no
                          drama. El drama es gratis y viene en la frase de abajo.
                        </p>
                        <p className="font-serif text-2xl leading-snug">Alaedine no supera a Mar.</p>
                      </>
                    ) : null}

                    {chapter.id === "esposa" ? (
                      <>
                        <p>Alaedine quiere que Mar sea su futura esposa. Futura: todavía no. Esposa: ya lo ha decidido uno de los dos.</p>
                        <p>
                          El archivo admite decisiones de una persona cuando el documento está bloqueado. La ley, no.
                          Por eso esto es un archivo y no un juzgado.
                        </p>
                        <p>
                          Mar puede no presentarse al cargo. El cargo la espera igual. Ese es el problema de los cargos
                          inventados: trabajan solos y cobran en frases.
                        </p>
                        <Inventory
                          items={[
                            "Cargo: futura esposa",
                            "Quien lo escribe: Alaedine",
                            "Quien tiene que firmar: Mar",
                            "Firmas recibidas: cero",
                            "Frases al respecto: las que no se pueden borrar",
                          ]}
                        />
                      </>
                    ) : null}

                    {chapter.id === "traduccion" ? (
                      <>
                        <h3 className="font-serif text-2xl">Jordi decía / Nora oía</h3>
                        <Row k="ah" a="Jordi: ah" b="Nora: te quiero" />
                        <Row k="vale" a="Jordi: vale" b="Nora: boda" />
                        <Row k="ya está" a="Jordi: ya está" b="Nora: seguimos" />
                        <Row k="lo dejo" a="Jordi: lo dejo" b="Nora, al final: el proyecto sigue, yo me voy hacia arriba" />
                        <Row k="silencio" a="Jordi: (silencio)" b="Nora: está pensando en mí" />
                        <h3 className="pt-4 font-serif text-2xl">Alaedine escribía / el archivo traduce</h3>
                        <Row k="el pero" a="Es gay, pero quiere a Mar" b="El pero sobra. Se queda porque no se puede corregir." />
                        <Row k="el cargo" a="Futura esposa" b="Mar no ha firmado." />
                        <Row k="el estado" a="No supera" b="Capítulo sin última página." />
                        <Row k="la base" a="La vida se basa en Mar" b="El documento también." />
                        <Row k="el botón" a="Siguiente Mar" b="Otra vuelta. No otra persona." />
                      </>
                    ) : null}

                    {chapter.id === "cronologia" ? (
                      <ol className="space-y-4">
                        {BEATS.filter(
                          (beat) => filter === "todas" || beat.story === "ambas" || beat.story === filter,
                        ).map((beat, beatIndex) => (
                          <li key={beat.text} className="flex gap-4">
                            <span className="w-8 shrink-0 font-serif text-xl text-accent">
                              {String(beatIndex + 1).padStart(2, "0")}
                            </span>
                            <p className="border-l border-line pl-4 leading-normal">{beat.text}</p>
                          </li>
                        ))}
                      </ol>
                    ) : null}

                    {chapter.id === "comparativa" ? (
                      <>
                        <div className="hidden sm:grid sm:grid-cols-3 sm:gap-4">
                          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Dato</p>
                          <p className="font-serif text-xl">Nora + Jordi</p>
                          <p className="font-serif text-xl">Alaedine + Mar</p>
                        </div>
                        {COMPARE.map(([k, a, b]) => (
                          <Row key={k} k={k} a={a} b={b} />
                        ))}
                      </>
                    ) : null}

                    {chapter.id === "cierre" ? (
                      <>
                        <p>
                          Nora y Jordi caben en pasado: se separaron porque él la dejó. Ella era un proyecto del
                          millón porque se hizo modelo. Esa historia se puede cerrar. Se ha cerrado.
                        </p>
                        <p>
                          Alaedine y Mar siguen en presente. Alaedine no supera a Mar. La vida de Alaedine se basa en
                          Mar. Esa historia no cabe en pasado porque el botón sigue diciendo siguiente.
                        </p>
                        <div className="flex justify-start py-4">
                          <span className="stamp text-sm">Bloqueado permanentemente</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenVerdict(true)}
                          className="min-h-11 rounded-full border border-line px-4 text-sm font-semibold"
                        >
                          {openVerdict ? "Veredicto abierto" : "Abrir el veredicto"}
                        </button>
                        {openVerdict ? (
                          <p className="font-serif text-2xl leading-snug">
                            No gana quien más quiere. Gana Nora, que se fue hacia arriba. No gana Alaedine, que se
                            quedó en la frase. Jordi no jugaba. Mar no estaba en la partida. El millón sí estaba, y
                            era ella.
                          </p>
                        ) : null}
                        <p className="text-sm text-muted">
                          Intentos de editar este archivo: {attempts}. Todos fallidos. Así se queda. Guardado
                          automático. De Mar, sobre todo.
                        </p>
                      </>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>

            <footer className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3 text-xs font-semibold uppercase tracking-widest text-muted sm:px-8">
              <span>Fin del archivo</span>
              <span className="inline-flex items-center gap-2">
                <Lock className="size-3.5" aria-hidden />
                {attempts} intentos fallidos
              </span>
            </footer>
          </article>

          <button
            type="button"
            onClick={() => goNext()}
            className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-accent text-lg font-semibold text-paper"
          >
            {nextLabel}
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </main>
  );
}
