(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  document.addEventListener("touchstart", () => {}, { passive: true }); // kvůli :active v iOS
  $("[data-current-year]").textContent = new Date().getFullYear();

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  document.documentElement.classList.add("js");

  /* ---------- menu: oranžové pole jezdí za aktuální sekcí ---------- */
  const nav = $(".nav");
  const mark = $(".nav-mark");
  const links = $$(".nav a:not(.nav-logo)");
  let here = null;
  const moveMark = (a) => {
    links.forEach((x) => x.classList.toggle("lit", x === a));
    nav.classList.toggle("marked", !!a);
    if (!a) return;
    mark.style.width = `${a.offsetWidth}px`;
    mark.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const setHere = (a) => {
    here = a;
    links.forEach((x) => { if (x === a) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
    moveMark(a);
    if (a && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
  };
  const sections = links.map((a) => $(a.hash));
  const spy = () => {
    nav.classList.toggle("stuck", nav.getBoundingClientRect().top <= 0);
    const line = innerHeight * 0.4;
    let i = sections.findLastIndex((s) => s.getBoundingClientRect().top <= line);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) i = links.length - 1;
    const a = links[i] || null;
    if (a !== here) setHere(a);
  };
  let waiting = false;
  addEventListener("scroll", () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; spy(); });
  }, { passive: true });
  if (matchMedia("(hover: hover)").matches) {
    links.forEach((a) => a.addEventListener("pointerenter", () => moveMark(a)));
    nav.addEventListener("pointerleave", () => moveMark(here));
  }
  new ResizeObserver(() => moveMark(here)).observe(nav);
  $(".nav-logo").addEventListener("transitionend", () => moveMark(here));
  spy();

  /* ---------- nadpisy vyjedou, když na ně dojde ---------- */
  const rise = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    $(".big", e.target).classList.add("in");
    rise.unobserve(e.target);
  }), { rootMargin: "0px 0px -12% 0px" }); // sleduje se rodič, oříznutý nadpis by se nehlásil
  $$(".big").forEach((h) => rise.observe(h.parentElement));

  /* ---------- přepínače ---------- */
  const segment = (box, onPick) => {
    const pill = $(".seg-pill", box);
    const buttons = $$("button", box);
    const move = (animate) => {
      const b = buttons.find((x) => x.getAttribute("aria-pressed") === "true");
      if (!animate) pill.style.transition = "none";
      pill.style.transform = `translateX(${b.offsetLeft}px)`;
      pill.style.width = `${b.offsetWidth}px`;
      if (!animate) { void pill.offsetWidth; pill.style.transition = ""; }
    };
    buttons.forEach((b) => b.addEventListener("click", () => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", x === b));
      move(true);
      onPick(b.value);
    }));
    new ResizeObserver(() => move(false)).observe(box);
  };
  segment($("[data-lang]"), (lang) => $$("[data-text]").forEach((t) => { t.hidden = t.dataset.text !== lang; }));

  /* ---------- vystoupení ---------- */
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  const shows = [...(window.KONCERTY || [])].sort((a, b) => b.date.localeCompare(a.date));
  const last = (s) => s.end || s.date;
  const past = shows.filter((s) => last(s) < today);
  const formatDate = ({ date, end }) => {
    const [y, m, d] = date.split("-").map(Number);
    if (!end) return `${d}. ${m}. ${y}`;
    const [, m2, d2] = end.split("-").map(Number);
    return m === m2 ? `${d}.–${d2}. ${m}. ${y}` : `${d}. ${m}. – ${d2}. ${m2}. ${y}`;
  };
  const renderShows = (list, items) => list.replaceChildren(...items.map((s) => {
    const li = el("li");
    const time = el("time", formatDate(s));
    time.dateTime = s.date;
    const title = el("b", s.url ? "" : s.title);
    if (s.url) {
      const a = el("a", s.title);
      a.href = s.url;
      title.append(a);
    }
    li.append(time, title, el("span", [s.place, s.venue, s.time, s.note].filter(Boolean).join(", ")));
    return li;
  }));
  const upcomingList = $('[data-shows="upcoming"]');
  renderShows(upcomingList, shows.filter((s) => last(s) >= today).reverse());
  if (!upcomingList.children.length) upcomingList.append(el("li", "Žádná plánovaná vystoupení", "none"));

  const years = [...new Set(past.map((s) => s.date.slice(0, 4)))];
  const showYear = (year) => renderShows($('[data-shows="past"]'), past.filter((s) => s.date.startsWith(year)));
  $("[data-years]").append(...years.map((y, i) => {
    const b = el("button", y);
    b.type = "button";
    b.value = y;
    b.setAttribute("aria-pressed", i === 0);
    return b;
  }));
  if (years.length) {
    segment($("[data-years]"), showYear);
    showYear(years[0]);
  }

  /* ---------- alba: police s CD, otevřené je vždy jedno ---------- */
  const discs = $$(".disc");
  discs.forEach((d) => $(".spine", d).addEventListener("click", () => discs.forEach((x) => {
    x.classList.toggle("open", x === d);
    $(".spine", x).setAttribute("aria-expanded", x === d);
  })));

  /* ---------- přehrávač ---------- */
  const player = $(".player");
  const seek = $("input", player);
  const audio = new Audio();
  const tracks = $$("button.track");
  let current = null;
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const albumOf = (t) => t.closest(".disc");
  const sync = () => {
    const playing = !audio.paused;
    player.classList.toggle("playing", playing);
    $(".player-play").setAttribute("aria-label", playing ? "Pozastavit" : "Přehrát");
    tracks.forEach((t) => t.classList.toggle("on", playing && t === current));
  };
  const start = () => audio.play().catch((e) => {
    if (e.name !== "AbortError") $("p span", player).textContent = "Skladbu se nepodařilo přehrát.";
  });
  const play = (t) => {
    if (t === current) return audio.paused ? start() : audio.pause();
    current = t;
    audio.src = t.dataset.src;
    $("p b", player).textContent = $("b", t).textContent;
    $("p span", player).textContent = $("h3", albumOf(t)).textContent;
    player.hidden = false;
    document.body.classList.add("has-player");
    start();
  };
  tracks.forEach((t) => t.addEventListener("click", () => play(t)));
  $(".player-play").addEventListener("click", () => current && play(current));
  $(".player-close").addEventListener("click", () => {
    audio.pause();
    player.hidden = true;
    document.body.classList.remove("has-player");
    current?.focus({ preventScroll: true });
    current = null;
  });
  seek.addEventListener("input", () => { if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration; });
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    seek.value = (audio.currentTime / audio.duration) * 1000;
    seek.setAttribute("aria-valuetext", clock(audio.currentTime));
    $("time", player).textContent = `${clock(audio.currentTime)} / ${clock(audio.duration)}`;
  });
  audio.addEventListener("ended", () => {
    const next = tracks[tracks.indexOf(current) + 1];
    if (next && albumOf(next) === albumOf(current)) play(next);
  });

  /* ---------- video: YouTube se načte až po kliknutí ---------- */
  const screen = $(".screen");
  $$(".tv a").forEach((a) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    audio.pause();
    const f = el("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1`;
    f.title = $("b", a).textContent;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    screen.replaceChildren(f);
    $$(".playlist a").forEach((x) => { if (x.dataset.id === a.dataset.id) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
    if (screen.getBoundingClientRect().top < nav.offsetHeight) $("#video").scrollIntoView();
    f.focus({ preventScroll: true });
  }));

  /* ---------- fotky ---------- */
  const light = $(".light");
  const photos = $$(".wall a");
  let at = 0;
  const show = (n) => {
    at = (n + photos.length) % photos.length;
    const img = $("img", light);
    img.src = photos[at].href;
    img.alt = $("img", photos[at]).alt;
  };
  // fotka se plynule zvětší ze zdi a zase se do ní vrátí
  const morph = async (from, change, to) => {
    if (!document.startViewTransition || calm.matches) return change();
    from().style.viewTransitionName = "foto";
    const t = document.startViewTransition(async () => {
      from().style.viewTransitionName = "";
      change();
      to().style.viewTransitionName = "foto";
      await $("img", light).decode().catch(() => {});
    });
    await t.finished;
    to().style.viewTransitionName = "";
  };
  const big = () => $("img", light);
  const thumb = () => $("img", photos[at]);
  const closeLight = () => morph(big, () => light.close(), thumb);
  photos.forEach((a, n) => a.addEventListener("click", (e) => {
    e.preventDefault();
    at = n;
    morph(thumb, () => { show(n); light.showModal(); }, big);
  }));
  light.addEventListener("cancel", (e) => { e.preventDefault(); closeLight(); });
  $$("[data-go]", light).forEach((b) => b.addEventListener("click", () => show(at + Number(b.dataset.go))));
  $("[data-close]", light).addEventListener("click", closeLight);
  light.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  let touchX = 0;
  light.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  light.addEventListener("touchend", (e) => {
    const d = e.changedTouches[0].clientX - touchX;
    if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1));
  });

  /* ---------- objednávka CD ---------- */
  const COD = 80;
  const form = $(".shop form");
  const goods = $$(".goods li");
  const goodsError = $("#e-goods");
  const count = (li) => Math.min(20, Math.max(0, Math.floor(Number($("input", li).value)) || 0));
  const total = () => {
    const sum = goods.reduce((s, li) => s + count(li) * li.dataset.price, 0);
    return sum ? sum + COD : 0;
  };
  const update = () => {
    $("output", form).textContent = `${total()} Kč`;
    if (total()) goodsError.hidden = true;
  };
  const setCount = (li, n) => { $("input", li).value = Math.min(20, Math.max(0, n)); update(); };
  goods.forEach((li) => {
    $$("[data-step]", li).forEach((b) => b.addEventListener("click", () => setCount(li, count(li) + Number(b.dataset.step))));
    $("input", li).addEventListener("input", update);
  });
  $$("[data-buy]").forEach((b) => b.addEventListener("click", () => {
    const li = goods.find((x) => x.dataset.name === b.dataset.buy);
    if (!count(li)) setCount(li, 1);
    $("#obchod").scrollIntoView();
    $("input", li).focus({ preventScroll: true });
  }));

  const check = (input) => {
    const box = $("#e-" + input.name);
    if (!box) return true;
    const bad = !input.value.trim() && input.required ? "Tento údaj je povinný."
      : input.validity.typeMismatch ? "Zkontrolujte e-mail, třeba jan@seznam.cz." : "";
    box.textContent = bad;
    box.hidden = !bad;
    input.setAttribute("aria-invalid", !!bad);
    return !bad;
  };
  const inputs = $$(".address input");
  inputs.forEach((i) => {
    i.addEventListener("blur", () => { if (i.value) check(i); });
    i.addEventListener("input", () => { if (i.getAttribute("aria-invalid") === "true") check(i); });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = inputs.filter((i) => !check(i));
    goodsError.hidden = !!total();
    goodsError.textContent = total() ? "" : "Vyberte aspoň jedno CD.";
    if (!total()) return $("input", goods[0]).focus();
    if (bad.length) return bad[0].focus();
    const v = Object.fromEntries(new FormData(form));
    const text = [
      ...goods.filter(count).map((li) => `${count(li)}× ${li.dataset.name} (${li.dataset.year}): ${count(li) * li.dataset.price} Kč`),
      `Dobírka: ${COD} Kč`,
      `Celkem: ${total()} Kč`,
      "",
      `${v.jmeno} ${v.prijmeni}`, v.ulice, `${v.psc} ${v.mesto}`, v.email,
      ...[v.telefon, v.zprava && `\n${v.zprava}`].filter(Boolean),
    ].join("\n");
    $(".order pre").textContent = text;
    $(".order").hidden = false;
    location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent("Objednávka CD")}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`;
  });
  $("[data-copy]").addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText($(".order pre").textContent);
      e.target.textContent = "Zkopírováno";
    } catch {
      getSelection().selectAllChildren($(".order pre"));
    }
  });
  update();
})();
