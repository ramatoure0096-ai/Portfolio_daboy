/* =========================================================
   Portfolio — Ramata TOURE · interactions
   ========================================================= */
{
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- 1. Menu mobile ---------- */
  const burger = $(".burger");
  const menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const ouvert = menu.classList.toggle("menu--ouvert");
      burger.setAttribute("aria-expanded", ouvert);
    });
    $$(".menu a").forEach(a => a.addEventListener("click", () => {
      menu.classList.remove("menu--ouvert");
      burger.setAttribute("aria-expanded", "false");
    }));
  }

  /* ---------- 2. Ombre de l'en-tête + bouton retour en haut ---------- */
  const entete = $(".entete");
  const haut = $(".retour-haut");
  const auScroll = () => {
    const y = window.scrollY;
    entete.classList.toggle("entete--ombre", y > 10);
    if (haut) haut.classList.toggle("retour-haut--visible", y > 700);
  };
  window.addEventListener("scroll", auScroll, { passive: true });
  auScroll();
  if (haut) haut.addEventListener("click", () => window.scrollTo({ top: 0, behavior: calme ? "auto" : "smooth" }));

  /* ---------- 3. Lien actif dans le menu ---------- */
  const liens = $$('.menu a[href^="#"]:not(.bouton)');
  const sections = liens.map(a => $(a.getAttribute("href"))).filter(Boolean);
  const obsMenu = new IntersectionObserver(entrees => {
    entrees.forEach(e => {
      if (!e.isIntersecting) return;
      liens.forEach(a => a.classList.toggle("actif", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => obsMenu.observe(s));

  /* ---------- 4. Texte qui s'écrit tout seul ---------- */
  const mot = $("#mot");
  if (mot) {
    const mots = JSON.parse(mot.dataset.mots);
    if (calme) {
      mot.textContent = mots[0];
    } else {
      let i = 0, n = 0, efface = false;
      const tape = () => {
        const cible = mots[i];
        n += efface ? -1 : 1;
        mot.textContent = cible.slice(0, n);
        let delai = efface ? 45 : 85;
        if (!efface && n === cible.length) { efface = true; delai = 1800; }
        else if (efface && n === 0) { efface = false; i = (i + 1) % mots.length; delai = 350; }
        setTimeout(tape, delai);
      };
      tape();
    }
  }

  /* ---------- 5. Compteurs animés ---------- */
  const compteurs = $$("[data-cible]");
  const anime = el => {
    const cible = +el.dataset.cible, suffixe = el.dataset.suffixe || "";
    if (calme) { el.textContent = cible + suffixe; return; }
    const debut = performance.now(), duree = 1400;
    const pas = t => {
      const p = Math.min((t - debut) / duree, 1);
      const v = Math.round(cible * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + suffixe;
      if (p < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const obsCompteurs = new IntersectionObserver(entrees => {
    entrees.forEach(e => { if (e.isIntersecting) { anime(e.target); obsCompteurs.unobserve(e.target); } });
  }, { threshold: 0.6 });
  compteurs.forEach(c => obsCompteurs.observe(c));

  /* ---------- 6. Apparition au défilement ---------- */
  if (!calme) {
    const aReveler = $$(".chiffre, .atout, .trio__bloc, .galerie figure, .fonction, .defi, .navigateur, .modules li, .carte, .etapes li, .frise__etape, .contact__boite");
    aReveler.forEach(el => el.classList.add("reveler"));
    const obsReveler = new IntersectionObserver(entrees => {
      entrees.forEach(e => {
        if (!e.isIntersecting) return;
        const freres = [...e.target.parentElement.children];
        e.target.style.transitionDelay = Math.min(freres.indexOf(e.target), 6) * 70 + "ms";
        e.target.classList.add("visible");
        obsReveler.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    aReveler.forEach(el => obsReveler.observe(el));
  }

  /* ---------- 7. Agrandir les captures (visionneuse) ---------- */
  const images = $$(".galerie img, .navigateur img");
  if (images.length) {
    const boite = document.createElement("div");
    boite.className = "visionneuse";
    boite.setAttribute("role", "dialog");
    boite.setAttribute("aria-modal", "true");
    boite.setAttribute("aria-label", "Capture d'écran agrandie");
    boite.innerHTML = `
      <button class="visionneuse__fermer" aria-label="Fermer">&times;</button>
      <button class="visionneuse__nav visionneuse__nav--prec" aria-label="Capture précédente">&#8249;</button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button class="visionneuse__nav visionneuse__nav--suiv" aria-label="Capture suivante">&#8250;</button>`;
    document.body.appendChild(boite);
    const grande = $("img", boite), legende = $("figcaption", boite);
    let courant = 0, groupe = images;

    const montre = i => {
      courant = (i + groupe.length) % groupe.length;
      const img = groupe[courant];
      grande.src = img.src;
      grande.alt = img.alt;
      grande.classList.toggle("paysage", !!img.closest(".navigateur"));
      legende.textContent = img.alt;
    };
    const ouvre = img => {
      const projet = img.closest(".projet");
      groupe = projet ? images.filter(x => projet.contains(x)) : images;
      montre(groupe.indexOf(img));
      boite.classList.add("visionneuse--ouverte"); document.body.style.overflow = "hidden"; $(".visionneuse__fermer", boite).focus();
    };
    const ferme = () => { boite.classList.remove("visionneuse--ouverte"); document.body.style.overflow = ""; groupe[courant].focus(); };

    images.forEach(img => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.title = "Cliquer pour agrandir";
      img.addEventListener("click", () => ouvre(img));
      img.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvre(img); } });
    });
    $(".visionneuse__fermer", boite).addEventListener("click", ferme);
    $(".visionneuse__nav--prec", boite).addEventListener("click", () => montre(courant - 1));
    $(".visionneuse__nav--suiv", boite).addEventListener("click", () => montre(courant + 1));
    boite.addEventListener("click", e => { if (e.target === boite) ferme(); });
    document.addEventListener("keydown", e => {
      if (!boite.classList.contains("visionneuse--ouverte")) return;
      if (e.key === "Escape") ferme();
      if (e.key === "ArrowLeft") montre(courant - 1);
      if (e.key === "ArrowRight") montre(courant + 1);
    });
  }

  /* ---------- 8. Onglets des projets ---------- */
  const onglets = $$(".onglet");
  if (onglets.length) {
    document.documentElement.classList.add("js-onglets");
    const choisir = (onglet, focus) => {
      onglets.forEach(o => {
        const actif = o === onglet;
        o.setAttribute("aria-selected", actif);
        o.tabIndex = actif ? 0 : -1;
        $("#" + o.getAttribute("aria-controls")).hidden = !actif;
      });
      if (focus) onglet.focus();
    };
    onglets.forEach((o, i) => {
      o.addEventListener("click", () => choisir(o));
      o.addEventListener("keydown", e => {
        let n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % onglets.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + onglets.length) % onglets.length;
        if (e.key === "Home") n = 0;
        if (e.key === "End") n = onglets.length - 1;
        if (n !== null) { e.preventDefault(); choisir(onglets[n], true); }
      });
    });
    choisir(onglets[0]);
  }

  /* ---------- 9. Année automatique dans le pied de page ---------- */
  const annee = $("#annee");
  if (annee) annee.textContent = new Date().getFullYear();
}
