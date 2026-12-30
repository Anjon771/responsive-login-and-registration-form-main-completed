// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Walks up, walks back, runs and jumps. Then a blue head comes up
  function scene(p) {
    const K = [[0, 40], [0.16, 200], [0.3, 214], [0.44, 66], [0.6, 66], [0.72, 236]]; let i = 0; while (i < 4 && p > K[i + 1][0]) i++; const x = K[i][1] + (K[i + 1][1] - K[i][1]) * part(p, K[i][0], K[i + 1][0]), j = part(p, 0.72, 0.84), mv = Math.abs(K[i + 1][1] - K[i][1]) > 40 && p < 0.72 ? 1 : 0, w = Math.sin(p * (i > 3 ? 260 : 130)) * 20 * mv, sh = p > 0.44 && p < 0.6 ? Math.sin(p * 900) * 2 : 0;
    $("mn").setAttribute("transform", j > 0 ? `translate(${236 + j * 180} ${300 - Math.sin(j * Math.PI * 0.86) * 210 + j * j * 190}) rotate(${j * 300})` : `translate(${x + sh} 300)${i === 2 ? " scale(-1 1)" : ""}`); $("mn").style.opacity = j < 1 ? 1 : 0;
    $("l1").setAttribute("d", `M-8 0L${-8 + w} ${j > 0 ? 34 : 52}`); $("l2").setAttribute("d", `M8 0L${8 - w} ${j > 0 ? 30 : 52}`); const up = j > 0 ? -60 : 40; $("a1").setAttribute("d", `M-24-64L${p > 0.44 && p < 0.6 ? 10 : -46 - w * 0.4} ${-64 + up}`); $("a2").setAttribute("d", `M24-64L${p > 0.44 && p < 0.6 ? -10 : 46 + w * 0.4} ${-64 + up}`);
    const s = part(p, 0.83, 0.91); $("sp").setAttribute("transform", `translate(420 ${400 + s * 40}) scale(${0.6 + s * 0.7} ${Math.sin(s * Math.PI) * 1.2})`); $("sp").style.opacity = s > 0 && s < 1 ? 1 : 0;
    const h = part(p, 0.9, 0.95); $("hd").setAttribute("transform", `translate(${420 + Math.sin(p * 700) * 2} ${470 - h * 62 + Math.sin(p * 60) * 4})`); $("hd").style.opacity = h; $("wv").setAttribute("transform", `translate(${Math.sin(p * 20) * 16} 0)`);
    $("nu").textContent = p < 0.24 ? "1" : p < 0.5 ? "2" : p < 0.74 ? "2½" : p < 0.9 ? "3!" : "b-b"; $("ct").style.opacity = p > 0.04 ? 1 : p * 25;
  }
  const AT = [0, 0.24, 0.5, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
