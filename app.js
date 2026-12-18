
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("collection-grid");
  const search = document.getElementById("search");
  const prefectureFilter = document.getElementById("prefecture-filter");
  const itemFilter = document.getElementById("item-filter");
  const typeFilter = document.getElementById("type-filter");
  const clearButton = document.getElementById("clear-filters");
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");
  const dialog = document.getElementById("item-dialog");
  const dialogContent = document.getElementById("dialog-content");
  const dialogClose = document.getElementById("dialog-close");

  let allItems = [];

  // PREFECTURE AND REGION INFORMATION

  const regions = {
    hokkaido: ["hokkaido"],
    tohoku: ["aomori", "iwate", "miyagi", "akita", "yamagata", "fukushima", "tohoku"],
    kanto: ["ibaraki", "tochigi", "gunma", "saitama", "chiba", "tokyo", "kanagawa"],
    chubu: ["niigata", "toyama", "ishikawa", "fukui", "yamanashi", "nagano", "gifu", "shizuoka", "aichi", "hokuriku"],
    kansai: ["mie", "shiga", "kyoto", "osaka", "hyogo", "nara", "wakayama"],
    chugoku: ["tottori", "shimane", "okayama", "hiroshima", "yamaguchi"],
    shikoku: ["tokushima", "kagawa", "ehime", "kochi"],
    kyushu: ["fukuoka", "saga", "nagasaki", "kumamoto", "oita", "miyazaki", "kagoshima", "okinawa"]
  };

  const prefectureNames = {
    hokkaido: "Hokkaidō",
    aomori: "Aomori",
    iwate: "Iwate",
    miyagi: "Miyagi",
    akita: "Akita",
    yamagata: "Yamagata",
    fukushima: "Fukushima",
    ibaraki: "Ibaraki",
    tochigi: "Tochigi",
    gunma: "Gunma",
    saitama: "Saitama",
    chiba: "Chiba",
    tokyo: "Tokyo",
    kanagawa: "Kanagawa",
    niigata: "Niigata",
    toyama: "Toyama",
    ishikawa: "Ishikawa",
    fukui: "Fukui",
    yamanashi: "Yamanashi",
    nagano: "Nagano",
    gifu: "Gifu",
    shizuoka: "Shizuoka",
    aichi: "Aichi",
    mie: "Mie",
    shiga: "Shiga",
    kyoto: "Kyoto",
    osaka: "Ōsaka",
    hyogo: "Hyōgo",
    nara: "Nara",
    wakayama: "Wakayama",
    tottori: "Tottori",
    shimane: "Shimane",
    okayama: "Okayama",
    hiroshima: "Hiroshima",
    yamaguchi: "Yamaguchi",
    tokushima: "Tokushima",
    kagawa: "Kagawa",
    ehime: "Ehime",
    kochi: "Kōchi",
    fukuoka: "Fukuoka",
    saga: "Saga",
    nagasaki: "Nagasaki",
    kumamoto: "Kumamoto",
    oita: "Ōita",
    miyazaki: "Miyazaki",
    kagoshima: "Kagoshima",
    okinawa: "Okinawa",
    hokuriku: "Hokuriku",
    tohoku: "Tōhoku"
  };

  const regionNames = {
    hokkaido: "Hokkaidō",
    tohoku: "Tōhoku",
    kanto: "Kantō",
    chubu: "Chūbu",
    kansai: "Kansai",
    chugoku: "Chūgoku",
    shikoku: "Shikoku",
    kyushu: "Kyūshū & Okinawa"
  };

  // pieces that aren't tied to a prefecture
  const NON_LIMITED = "non-limited";
  prefectureNames[NON_LIMITED] = "Non-limited";

  function prefectureOf(item) {
    return item.prefecture || NON_LIMITED;
  }

  function getRegion(prefecture) {
    for (const [region, prefectures] of Object.entries(regions)) {
      if (prefectures.includes(prefecture)) {
        return region;
      }
    }
    return "";
  }

  function capitalize(value) {
    return String(value || "")
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  // POPULATE PREFECTURE FILTER

  function populatePrefectures(prefectures) {
    prefectureFilter.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "all prefectures";
    prefectureFilter.appendChild(defaultOption);

    const nonLimitedOption = document.createElement("option");
    nonLimitedOption.value = NON_LIMITED;
    nonLimitedOption.textContent = prefectureNames[NON_LIMITED];
    prefectureFilter.appendChild(nonLimitedOption);

    const sorted = [...prefectures].filter(p => p !== NON_LIMITED).sort((a, b) =>
      (prefectureNames[a] || a).localeCompare(prefectureNames[b] || b)
    );

    sorted.forEach(prefecture => {
      const option = document.createElement("option");
      option.value = prefecture;
      option.textContent = prefectureNames[prefecture] || capitalize(prefecture);
      prefectureFilter.appendChild(option);
    });
  }

  function placeholder(text) {
    const wrap = makeElement("span", "item-image-placeholder");
    const bear = document.createElement("img");
    bear.src = "images/rilakkuma.png";
    bear.alt = "";
    wrap.appendChild(bear);
    wrap.appendChild(makeElement("em", "", text));
    return wrap;
  }

  // TEXT HELPERS (tumblr-style captions)

  const regionLabels = {
    hokkaido: "hokkaidō", tohoku: "tōhoku", kanto: "kantō", chubu: "chūbu",
    kansai: "kansai", chugoku: "chūgoku", shikoku: "shikoku", kyushu: "kyūshū"
  };

  function placeName(item) {
    const key = prefectureOf(item);
    if (key === NON_LIMITED) return "non-limited";
    return `${prefectureNames[key] || key}, japan`;
  }

  function typeLine(item) {
    const types = Array.isArray(item.type) ? item.type : [];
    return `tp : gotochi${types.length ? ` (${types.join(" + ")})` : ""}`;
  }

  // "︵ ★.⠀⠀ title⠀//⠀place"
  function titleLine(item) {
    const p = makeElement("p");
    p.append(document.createTextNode("︵ ★.⠀⠀ "));
    p.appendChild(makeElement("b", "", item.title || ""));
    p.append(document.createTextNode(`⠀//⠀${placeName(item)}`));
    return p;
  }

  function captionBlock(item, className) {
    const box = makeElement("div", className);
    box.appendChild(makeElement("p", "", typeLine(item)));
    box.appendChild(titleLine(item));
    return box;
  }

  // tags: each one applies the matching filter
  function tagLinks(item) {
    const tags = makeElement("div", "tags");
    const list = [];
    if (item.item) list.push([item.item, () => setFilter(itemFilter, item.item)]);
    if (item.subcategory) list.push([item.subcategory, () => setSubcategory(item.item, item.subcategory)]);
    const pref = prefectureOf(item);
    list.push([pref === NON_LIMITED ? "non-limited" : (prefectureNames[pref] || pref).toLowerCase(),
      () => setFilter(prefectureFilter, pref)]);
    const region = getRegion(pref);
    if (region) list.push([regionLabels[region] || region, () => setSearch(region)]);
    (Array.isArray(item.type) ? item.type : []).forEach(t =>
      list.push([t, () => setFilter(typeFilter, t)]));
    if (item.edition) list.push([item.edition, () => setEdition(item.edition)]);

    list.forEach(([label, action]) => {
      const a = makeElement("a", "", `#${label}`);
      a.href = "#";
      a.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); action(); });
      tags.appendChild(a);
    });
    return tags;
  }

  // exact subcategory filter (#dish, #fruit…), set by clicking a tag
  let activeSubcategory = "";

  function setSubcategory(category, sub) {
    resetFilters();
    itemFilter.value = category;
    activeSubcategory = sub;
    afterTagClick();
  }

  // exact edition filter (#anniversary…)
  let activeEdition = "";

  function setEdition(edition) {
    resetFilters();
    activeEdition = edition;
    afterTagClick();
  }

  function resetFilters() {
    activeEdition = "";
    activeSubcategory = "";
    search.value = "";
    prefectureFilter.value = "";
    itemFilter.value = "";
    typeFilter.value = "";
  }

  function afterTagClick() {
    if (dialog.open) dialog.close();
    applyFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setFilter(select, value) {
    resetFilters();
    select.value = value;
    afterTagClick();
  }

  function setSearch(value) {
    resetFilters();
    search.value = value;
    afterTagClick();
  }

  // CREATE POST

  function createCard(item) {
    const post = makeElement("article", "posts");

    const photo = makeElement("div", "post-photo");
    if (item.image) {
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.title || "rilakkuma gotochi";
      image.loading = "lazy";
      image.addEventListener("error", () => { image.replaceWith(placeholder("image unavailable")); });
      photo.appendChild(image);
    } else {
      photo.appendChild(placeholder("image coming soon"));
    }
    photo.addEventListener("click", () => openItem(item));
    post.appendChild(photo);

    const caption = captionBlock(item, "caption");
    const more = makeElement("a", "read_more", "keep reading");
    more.href = "#";
    more.addEventListener("click", e => { e.preventDefault(); openItem(item); });
    caption.appendChild(more);
    post.appendChild(caption);

    // hover layer, like the tumblr theme
    const inf = makeElement("div", "inf");
    const open = makeElement("a", "open", "keep reading");
    open.addEventListener("click", () => openItem(item));
    inf.append(open, tagLinks(item));
    post.appendChild(inf);

    return post;
  }

  // **bold** support for descriptions (built with DOM nodes, never innerHTML)
  function richText(text) {
    const frag = document.createDocumentFragment();
    String(text).split(/\*\*(.+?)\*\*/g).forEach((part, i) => {
      if (!part) return;
      frag.appendChild(i % 2 ? makeElement("strong", "", part) : document.createTextNode(part));
    });
    return frag;
  }

  // PERMALINK VIEW

  function openItem(item) {
    dialogContent.replaceChildren();

    const frame = makeElement("div", "dialog-frame");
    if (item.image) {
      const image = document.createElement("img");
      image.className = "dialog-image";
      image.src = item.image;
      image.alt = item.title || "rilakkuma gotochi";
      image.addEventListener("error", () => { image.replaceWith(placeholder("image unavailable")); });
      frame.appendChild(image);
    } else {
      frame.appendChild(placeholder("image coming soon"));
    }
    dialogContent.appendChild(frame);

    dialogContent.appendChild(captionBlock(item, "dialog-caption"));

    // optional field: also_available: [{ "label": "blister pack", "id": "other-item-id" }]
    const alsoList = Array.isArray(item.also_available) ? item.also_available : [];
    const alsoLinks = alsoList
      .map(a => [a.label || "", allItems.find(i => i.id === a.id)])
      .filter(([, other]) => other);
    if (alsoLinks.length) {
      const quote = makeElement("blockquote", "also-available");
      const line = makeElement("p");
      line.append(document.createTextNode("⠀also available as "));
      alsoLinks.forEach(([label, other], i) => {
        if (i) line.append(document.createTextNode(" "));
        const a = makeElement("a", "", `[ ${label || (other.type || []).join(" + ")} ]`);
        a.href = "#";
        a.addEventListener("click", e => { e.preventDefault(); openItem(other); });
        line.appendChild(a);
      });
      line.append(document.createTextNode("⠀☆ ˚.⋆"));
      quote.appendChild(line);
      dialogContent.appendChild(quote);
    }

    // description in 〝 〞 like the tumblr posts
    const paragraphs = Array.isArray(item.description) ? item.description : (item.description ? [item.description] : []);
    if (paragraphs.length) {
      const quote = document.createElement("blockquote");
      paragraphs.forEach((text, i) => {
        const el = makeElement("p");
        if (i === 0) el.append(document.createTextNode("〝 "));
        el.appendChild(richText(text));
        if (i === paragraphs.length - 1) el.append(document.createTextNode(" 〞"));
        quote.appendChild(el);
      });
      dialogContent.appendChild(quote);
    }

    if (item.price) dialogContent.appendChild(makeElement("p", "dialog-where", item.price));

    // optional field: where: [{label, status, text, link?}]
    if (Array.isArray(item.where) && item.where.length) {
      item.where.forEach(w => {
        const box = makeElement("div", "dialog-where");
        const head = makeElement("p");
        if (w.label) head.appendChild(makeElement("b", "", w.label));
        if (w.status) head.append(document.createTextNode(`⠀//⠀${w.status}`));
        box.appendChild(head);
        if (w.text) box.appendChild(makeElement("p", "", w.text));
        if (w.link) {
          const a = document.createElement("a");
          a.href = w.link; a.target = "_blank"; a.rel = "noopener noreferrer";
          a.textContent = w.link_label || "more info";
          box.appendChild(a);
        }
        dialogContent.appendChild(box);
      });
    }

    if (item.image_credit || item.image_source) {
      const credit = makeElement("p", "dialog-credit");
      if (item.image_credit) credit.textContent = `image credit: ${item.image_credit}`;
      if (item.image_source) {
        const link = document.createElement("a");
        link.href = item.image_source; link.target = "_blank"; link.rel = "noopener noreferrer";
        link.textContent = " view original source";
        credit.appendChild(link);
      }
      dialogContent.appendChild(credit);
    }

    const tags = tagLinks(item);
    tags.classList.add("dialog-tags");
    dialogContent.appendChild(tags);

    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    history.replaceState(null, "", "#" + encodeURIComponent(item.title));
  }

  // FILTER AND SEARCH

  function applyFilters() {
    const query = normalize(search.value);
    const selectedPrefecture = prefectureFilter.value;
    const selectedItem = itemFilter.value;
    const selectedType = typeFilter.value;

    const filtered = allItems.filter(item => {
      const searchableContent = normalize([
        item.title,
        item.prefecture,
        prefectureNames[prefectureOf(item)],
        item.region,
        item.item,
        item.subcategory,
        item.edition,
        ...(item.type || []),
        ...(Array.isArray(item.description) ? item.description : [item.description || ""])
      ].join(" ").replace(/\*\*/g, ""));

      const matchesSearch = !query || searchableContent.includes(query);
      const matchesPrefecture = !selectedPrefecture || prefectureOf(item) === selectedPrefecture;
      const matchesItem = !selectedItem || item.item === selectedItem;
      const matchesType = !selectedType || (item.type || []).includes(selectedType);
      const matchesSub = !activeSubcategory || item.subcategory === activeSubcategory;
      const matchesEdition = !activeEdition || item.edition === activeEdition;

      return matchesSearch &&
        matchesPrefecture &&
        matchesItem &&
        matchesType &&
        matchesSub &&
        matchesEdition;
    });

    renderItems(filtered);
  }

  // DISPLAY ITEMS

  function renderItems(items) {
    grid.replaceChildren();

    resultCount.textContent =
      `${items.length} gotochi` + (activeSubcategory ? ` · #${activeSubcategory}` : "") +
      (activeEdition ? ` · #${activeEdition}` : "");

    emptyState.hidden = items.length !== 0;

    items.forEach(item => {
      grid.appendChild(createCard(item));
    });
  }

  // CLEAR FILTERS

  function clearFilters() {
    resetFilters();

    applyFilters();
  }

  search.addEventListener("input", applyFilters);
  prefectureFilter.addEventListener("change", applyFilters);
  itemFilter.addEventListener("change", () => { activeSubcategory = ""; applyFilters(); });
  typeFilter.addEventListener("change", applyFilters);
  clearButton.addEventListener("click", clearFilters);

  dialogClose.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => history.replaceState(null, "", location.pathname));

  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  // ABOUT / TYPES TOGGLES (like the tumblr header)
  document.querySelectorAll("[data-toggle]").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const panel = document.getElementById(link.dataset.toggle);
      if (panel) panel.hidden = !panel.hidden;
    });
  });

  // LOAD DATABASE

  async function loadCollection() {
    try {
      const response = await fetch("items.json");

      if (!response.ok) {
        throw new Error("Could not load items.json");
      }

      const data = await response.json();

      // newest first: the last item in items.json is shown at the top
      allItems = Array.isArray(data.items) ? [...data.items].reverse() : [];

      populatePrefectures(
        Array.isArray(data.prefectures) ? data.prefectures : Object.keys(prefectureNames)
      );

      applyFilters();

      const hash = decodeURIComponent(location.hash.slice(1));
      const linked = allItems.find(i => i.title === hash);
      if (linked) openItem(linked);

    } catch (error) {
      console.error(error);

      grid.replaceChildren(
        makeElement(
          "p",
          "loading-message",
          "the collection could not be loaded."
        )
      );

      resultCount.textContent = "unable to load collection";
    }
  }

  loadCollection();
});
