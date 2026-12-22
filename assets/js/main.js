(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- menu ---------- */
  const root = document.documentElement;
  const menuBtn = $(".menu-btn");
  const setMenu = (open) => {
    root.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "Zavřít" : "Menu";
  };
  menuBtn.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia("(min-width: 941px)").addEventListener("change", () => setMenu(false));

  // na úvodu se malé logo ukáže, až velké odjede z obrazovky
  const bigLogo = $(".hero h1");
  if (bigLogo) {
    new IntersectionObserver(([e]) => document.body.classList.toggle("scrolled", !e.isIntersecting), { rootMargin: "-76px 0px 0px" }).observe(bigLogo);
  }

  /* ---------- vystoupení ---------- */
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  const shows = [...(window.KONCERTY || [])].sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = shows.filter((s) => (s.end || s.date) >= today).reverse();
  const past = shows.filter((s) => (s.end || s.date) < today);

  const formatDate = ({ date, end }) => {
    const [y, m, d] = date.split("-").map(Number);
    if (!end) return `${d}. ${m}. ${y}`;
    const [, m2, d2] = end.split("-").map(Number);
    return m === m2 ? `${d}.–${d2}. ${m}. ${y}` : `${d}. ${m}. – ${d2}. ${m2}. ${y}`;
  };
  const renderShows = (list, items) => {
    list.replaceChildren(...items.map((s) => {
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
    if (!items.length) list.append(el("li", "Žádná plánovaná vystoupení", "none"));
  };

  const home = $('[data-shows="home"]');
  if (home) {
    renderShows(home, (upcoming.length ? upcoming : past).slice(0, 5));
    $("[data-shows-title]").textContent = upcoming.length ? "Nadcházející vystoupení" : "Uplynulá vystoupení";
  }
  const upcomingList = $('[data-shows="upcoming"]');
  if (upcomingList) {
    renderShows(upcomingList, upcoming);
    const pastList = $('[data-shows="past"]');
    const buttons = [...new Set(past.map((s) => s.date.slice(0, 4)))].map((year) => {
      const b = el("button", year);
      b.type = "button";
      b.addEventListener("click", () => {
        buttons.forEach((x) => x.setAttribute("aria-pressed", x === b));
        renderShows(pastList, past.filter((s) => s.date.startsWith(year)));
      });
      return b;
    });
    $(".years").append(...buttons);
    buttons[0]?.click();
  }

  /* ---------- přehrávač ---------- */
  const tracks = $$(".track");
  if (tracks.length) {
    const player = $(".player");
    const canvas = $(".player-string");
    const seek = $(".player-seek");
    const audio = new Audio();
    let current = null;
    let frame = 0;
    let swing = 0;

    const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

    // průběh skladby jako struna, která při hraní kmitá
    const draw = (t) => {
      const playing = !audio.paused;
      swing += ((playing && !calm.matches ? 1 : 0) - swing) * 0.08;
      const ratio = devicePixelRatio || 1;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio)) { canvas.width = w * ratio; canvas.height = h * ratio; }
      const c = canvas.getContext("2d");
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, w, h);
      const done = audio.duration ? audio.currentTime / audio.duration : 0;
      const y = (x) => h / 2 + Math.sin((x / w) * Math.PI) * swing *
        (Math.sin(x / 38 + t / 70) * Math.sin(t / 310) * 6 + Math.sin(x / 90 - t / 110) * 4);
      const line = (from, to, color, width) => {
        c.beginPath();
        for (let x = from; x <= to; x += 3) c.lineTo(x, y(x));
        c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.stroke();
      };
      line(4, w - 4, "#6b6b72", 2);
      const head = 4 + (w - 8) * done;
      line(4, head, "#ff9d00", 4);
      c.beginPath(); c.arc(head, y(head), 7, 0, 7); c.fillStyle = "#ff9d00"; c.fill();
      frame = playing || swing > 0.01 ? requestAnimationFrame(draw) : 0;
    };
    const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };

    const sync = () => {
      const playing = !audio.paused;
      player.classList.toggle("playing", playing);
      $(".player-toggle").setAttribute("aria-label", playing ? "Pozastavit" : "Přehrát");
      tracks.forEach((t) => t.classList.toggle("on", t === current && playing));
      redraw();
    };
    const start = () => audio.play().catch((e) => {
      if (e.name !== "AbortError") $(".player-title span").textContent = "Skladbu se nepodařilo přehrát";
    });
    const play = (track) => {
      if (track === current) return audio.paused ? start() : audio.pause();
      current = track;
      audio.src = track.dataset.src;
      $(".player-title b").textContent = $("span", track).textContent;
      $(".player-title span").textContent = track.dataset.album;
      player.hidden = false;
      document.body.classList.add("has-player");
      start();
    };

    tracks.forEach((t) => t.addEventListener("click", () => play(t)));
    $(".player-toggle").addEventListener("click", () => current && play(current));
    $(".player-close").addEventListener("click", () => {
      audio.pause();
      player.hidden = true;
      document.body.classList.remove("has-player");
      current?.focus();
      current = null;
    });
    seek.addEventListener("input", () => {
      if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
      redraw();
    });
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    audio.addEventListener("ended", () => {
      const next = tracks[tracks.indexOf(current) + 1];
      if (next && next.dataset.album === current.dataset.album) play(next);
    });
    audio.addEventListener("timeupdate", () => {
      if (!audio.duration) return;
      seek.value = (audio.currentTime / audio.duration) * 1000;
      $(".player-time").textContent = `${clock(audio.currentTime)} / ${clock(audio.duration)}`;
    });
    addEventListener("resize", () => { if (!player.hidden) redraw(); });
  }

  /* ---------- video: YouTube se načte až po kliknutí ---------- */
  $$("button.video").forEach((b) => {
    const img = $("img", b);
    const hide = () => { img.hidden = true; };
    img.addEventListener("error", hide);
    if (img.complete && !img.naturalWidth && img.currentSrc) hide();
    b.addEventListener("click", () => {
      const f = el("iframe", "", "video");
      f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1`;
      f.title = $("span", b).textContent;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      b.replaceWith(f);
      f.focus();
    });
  });

  /* ---------- fotogalerie ---------- */
  const light = $(".light");
  if (light) {
    const photos = $$(".gallery a");
    let i = 0;
    const show = (n) => {
      i = (n + photos.length) % photos.length;
      const img = $("img", light);
      img.src = photos[i].href;
      img.alt = $("img", photos[i]).alt;
    };
    photos.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); show(n); light.showModal(); }));
    $$("[data-go]", light).forEach((b) => b.addEventListener("click", () => show(i + Number(b.dataset.go))));
    $("[data-close]", light).addEventListener("click", () => light.close());
    light.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    let x = 0;
    light.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; }, { passive: true });
    light.addEventListener("touchend", (e) => {
      const d = e.changedTouches[0].clientX - x;
      if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1));
    });
  }

  /* ---------- čeština / angličtina ---------- */
  $$(".lang button").forEach((b) => b.addEventListener("click", () => {
    $$(".lang button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$("[data-block]").forEach((d) => { d.hidden = d.dataset.block !== b.dataset.lang; });
  }));

  /* ---------- objednávka CD ---------- */
  const shop = $(".shop");
  if (shop) {
    const COD = 80;
    const note = $(".note", shop);
    const items = () => $$(".goods li").map((li) => ({
      name: li.dataset.name,
      price: Number(li.dataset.price),
      count: Math.min(20, Math.max(0, Math.floor(Number($("input", li).value)) || 0)),
    })).filter((p) => p.count);
    const total = () => {
      const sum = items().reduce((s, p) => s + p.count * p.price, 0);
      return sum ? sum + COD : 0;
    };
    const update = () => { $("output", shop).textContent = `${total()} Kč`; };
    $$(".goods li").forEach((li) => {
      const input = $("input", li);
      $$("[data-step]", li).forEach((b) => b.addEventListener("click", () => {
        input.value = Math.min(20, Math.max(0, (Number(input.value) || 0) + Number(b.dataset.step)));
        update();
      }));
      input.addEventListener("input", update);
    });
    shop.addEventListener("submit", (e) => {
      e.preventDefault();
      const order = items();
      note.classList.toggle("err", !order.length);
      if (!order.length) { note.textContent = "Vyberte aspoň jedno CD."; return; }
      const v = Object.fromEntries(new FormData(shop));
      const text = [
        ...order.map((p) => `${p.count}× ${p.name}: ${p.count * p.price} Kč`),
        `Dobírka: ${COD} Kč`,
        `Celkem: ${total()} Kč`,
        "",
        `${v.jmeno} ${v.prijmeni}`, v.ulice, `${v.psc} ${v.mesto}`, v.email,
        ...[v.telefon, v.zprava && `\n${v.zprava}`].filter(Boolean),
      ].join("\n");
      note.textContent = "Objednávka je připravená ve vašem e-mailu, zbývá ji odeslat.";
      $(".fallback", shop).hidden = false;
      $("pre", shop).textContent = text;
      location.href = `mailto:${shop.dataset.mail}?subject=${encodeURIComponent("Objednávka CD")}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`;
    });
    $("[data-copy]", shop).addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText($("pre", shop).textContent);
        e.target.textContent = "Zkopírováno";
      } catch {
        getSelection().selectAllChildren($("pre", shop));
      }
    });
    update();
  }
})();
