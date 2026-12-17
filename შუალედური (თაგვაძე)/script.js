gsap.registerPlugin(ScrollTrigger);

// 0. სურათების ავტომატური SVG რეზერვი (ოფლაინ რეჟიმისთვის)
function createVolcanoFallback(title) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="540" viewBox="0 0 900 540">
    <defs>
      <radialGradient id="magma" cx="50%" cy="65%" r="70%">
        <stop offset="0%" stop-color="#3b1508"/>
        <stop offset="100%" stop-color="#0a0908"/>
      </radialGradient>
    </defs>
    <rect width="900" height="540" fill="url(#magma)"/>
    <polygon points="450,145 640,385 260,385" fill="none" stroke="#ff4d00" stroke-opacity="0.45" stroke-width="2"/>
    <circle cx="450" cy="145" r="38" fill="none" stroke="#ffb703" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="5 5"/>
    <text x="450" y="435" fill="#f5efe6" font-family="Georgia, serif" font-size="24" text-anchor="middle">${title}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

document.querySelectorAll("img").forEach((img) => {
  img.addEventListener("error", () => {
    const label = img.dataset.fallbackTitle || img.alt || "ცეცხლოვანი სარტყელი";
    img.src = createVolcanoFallback(label);
  });
});

// 1. ზედა სქროლ-პროგრესის ზოლი და მაგმის ტემპერატურის საზომი (20°C -> 1,200°C)
const tempValueEl = document.getElementById("temp-value");

gsap.to(".scroll-progress", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: {
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    scrub: 0.2,
    onUpdate: (self) => {
      const celsius = Math.round(20 + self.progress * 1180);
      tempValueEl.textContent = `${celsius.toLocaleString("en-US")}°C`;
    }
  }
});

// 2. HERO სექციის შესავალი ანიმაცია
const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
heroTl
  .from(".hero-eyebrow", { y: 22, opacity: 0, duration: 0.75 })
  .from(".hero-title", { y: 36, opacity: 0, duration: 0.95 }, "-=0.45")
  .from(".hero-subtitle", { y: 22, opacity: 0, duration: 0.8 }, "-=0.55")
  .from(".hero-scroll-cue", { y: 14, opacity: 0, duration: 0.65 }, "-=0.4");

// 3. სრულეკრანიანი სლაიდშოუ (Pinned ScrollTrigger)
const slides = gsap.utils.toArray(".slide");
const dots = gsap.utils.toArray(".slide-dot");
const slideCounterEl = document.getElementById("current-slide-num");
const slideBarFill = document.getElementById("slideshow-bar-fill");
let currentSlideIndex = 0;

function activateSlide(nextIndex) {
  if (nextIndex === currentSlideIndex || !slides[nextIndex]) return;

  const prevSlide = slides[currentSlideIndex];
  const nextSlide = slides[nextIndex];

  dots.forEach((d, idx) => d.classList.toggle("is-active", idx === nextIndex));
  slideCounterEl.textContent = String(nextIndex + 1).padStart(2, "0");

  gsap.to(prevSlide, {
    autoAlpha: 0,
    duration: 0.65,
    ease: "power2.out",
    onComplete: () => prevSlide.classList.remove("is-active")
  });

  nextSlide.classList.add("is-active");
  gsap.fromTo(nextSlide, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.75, ease: "power2.out" });

  // Ken Burns ფონის მოძრაობა და ტექსტის გამოჩენა
  gsap.fromTo(
    nextSlide.querySelector(".slide-bg"),
    { scale: 1.14 },
    { scale: 1.02, duration: 1.6, ease: "power2.out" }
  );

  gsap.fromTo(
    nextSlide.querySelectorAll(".slide-kicker, .slide-title, .slide-desc"),
    { y: 26, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.75, stagger: 0.1, ease: "power3.out" }
  );

  currentSlideIndex = nextIndex;
}

const slideshowTrigger = ScrollTrigger.create({
  trigger: "#slideshow",
  start: "top top",
  end: "+=300%",
  pin: true,
  scrub: 0.5,
  snap: {
    snapTo: 1 / (slides.length - 1),
    duration: { min: 0.25, max: 0.6 },
    ease: "power2.inOut"
  },
  onUpdate: (self) => {
    slideBarFill.style.width = `${Math.round(self.progress * 100)}%`;
    const targetIndex = Math.min(slides.length - 1, Math.floor(self.progress * slides.length));
    activateSlide(targetIndex);
  }
});

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const idx = Number(dot.dataset.target);
    const scrollTarget =
      slideshowTrigger.start +
      (slideshowTrigger.end - slideshowTrigger.start) * (idx / (slides.length - 1));
    window.scrollTo({ top: scrollTarget, behavior: "smooth" });
  });
});

// 4. თაიმლაინის SVG ხაზისა და ბარათების ანიმაცია
const timelineLine = document.getElementById("timeline-progress-line");
if (timelineLine) {
  const lineLength = timelineLine.getTotalLength();
  gsap.set(timelineLine, { strokeDasharray: lineLength, strokeDashoffset: lineLength });

  gsap.to(timelineLine, {
    strokeDashoffset: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".timeline-container",
      start: "top 70%",
      end: "bottom 75%",
      scrub: true
    }
  });
}

gsap.utils.toArray(".timeline-item").forEach((item) => {
  const fromX = item.classList.contains("left") ? -45 : 45;
  gsap.from(item, {
    x: fromX,
    opacity: 0,
    duration: 0.85,
    ease: "power3.out",
    scrollTrigger: {
      trigger: item,
      start: "top 82%",
      toggleActions: "play none none reverse"
    }
  });
});

// 5. სრულეკრანიანი ინტერაქტიული ვულკანების რუკა მარკერებით
const volcanoes = [
  {
    id: "fuji",
    name: "ფუძიამა (იაპონია)",
    height: "სიმაღლე: 3,776 მ",
    coords: "35.3606° N, 138.7274° E • კუნძული ჰონსიუ",
    x: 1038,
    y: 215,
    photo: "https://upload.wikimedia.org/wikipedia/commons/1/1b/080103_hakkai_fuji.jpg",
    desc: "იაპონიის უმაღლესი მწვერვალი და აქტიური სტრატოვულკანი, რომელიც ბოლოს 1707 წელს ამოიფრქვა და ტოკიო ვულკანური ფერფლით დაფარა."
  },
  {
    id: "vesuvius",
    name: "ვეზუვი (იტალია)",
    height: "სიმაღლე: 1,281 მ",
    coords: "40.8224° N, 14.4289° E • ნეაპოლის ყურე",
    x: 534,
    y: 205,
    photo: "https://upload.wikimedia.org/wikipedia/commons/1/10/Vesuvius_from_plane.jpg",
    desc: "კონტინენტური ევროპის ერთადერთი აქტიური ვულკანი, რომელმაც ახ.წ. 79 წელს ანტიკური ქალაქები პომპეი და ჰერკულანუმი გაანადგურა."
  },
  {
    id: "etna",
    name: "ეტნა (სიცილია, იტალია)",
    height: "სიმაღლე: 3,357 მ",
    coords: "37.7510° N, 14.9934° E • სიცილია",
    x: 542,
    y: 224,
    photo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Etna_eruption_seen_from_the_International_Space_Station.jpg",
    desc: "ევროპის უმაღლესი და მსოფლიოს ერთ-ერთი ყველაზე აქტიური ვულკანი, რომელიც თითქმის უწყვეტად აფრქვევს აირებსა და ლავას."
  },
  {
    id: "krakatoa",
    name: "კრაკატაუ (ინდონეზია)",
    height: "სიმაღლე: 813 მ",
    coords: "6.1021° S, 105.4230° E • ზონდის სრუტე",
    x: 892,
    y: 348,
    photo: "https://upload.wikimedia.org/wikipedia/commons/8/82/Pahoehoe_toe.jpg",
    desc: "1883 წლის კატასტროფული აფეთქების შემდეგ ზღვის ფსკერიდან ახალი ვულკანური კონუსი — ანაკ-კრაკატაუ („კრაკატაუს შვილი“) ამოიზარდა."
  },
  {
    id: "kilauea",
    name: "კილაუეა (ჰავაი, აშშ)",
    height: "სიმაღლე: 1,247 მ",
    coords: "19.4069° N, 155.2834° W • წყნარი ოკეანე",
    x: 1135,
    y: 280,
    photo: "https://upload.wikimedia.org/wikipedia/commons/4/4e/Pu%27u_%27O%27o_volcanic_cone%2C_Kilauea%2C_Hawaii.jpg",
    desc: "მსოფლიოს ერთ-ერთი ყველაზე პროდუქტიული ფარისებრი ვულკანი, სადაც ცხელი ლავა პირდაპირ წყნარ ოკეანეში ჩაედინება და ახალ სანაპიროს ქმნის."
  }
];

const markersLayer = document.getElementById("markers-layer");
const mapViewport = document.getElementById("map-viewport");
const volcanoRoute = document.getElementById("volcano-route");
const placePhoto = document.getElementById("place-photo");
const placeHeight = document.getElementById("place-height");
const placeCoords = document.getElementById("place-coords");
const placeTitle = document.getElementById("place-title");
const placeDesc = document.getElementById("place-desc");
const placeStep = document.getElementById("place-step");
const mapCard = document.getElementById("map-card");

let activePlaceIndex = 0; // ვიწყებთ ფუძიამათი

if (volcanoRoute) {
  const routeLen = volcanoRoute.getTotalLength();
  gsap.set(volcanoRoute, { strokeDasharray: routeLen, strokeDashoffset: routeLen });

  gsap.to(volcanoRoute, {
    strokeDashoffset: 0,
    duration: 2.2,
    ease: "power2.inOut",
    scrollTrigger: {
      trigger: "#map-section",
      start: "top 65%",
      once: true
    }
  });
}

volcanoes.forEach((volc, index) => {
  const ns = "http://www.w3.org/2000/svg";
  const group = document.createElementNS(ns, "g");
  group.setAttribute("class", "map-marker");
  group.setAttribute("transform", `translate(${volc.x}, ${volc.y})`);
  group.dataset.index = index;

  const pulse = document.createElementNS(ns, "circle");
  pulse.setAttribute("r", "16");
  pulse.setAttribute("class", "marker-pulse");

  const core = document.createElementNS(ns, "circle");
  core.setAttribute("r", "7");
  core.setAttribute("class", "marker-core");

  const label = document.createElementNS(ns, "text");
  label.setAttribute("y", "-16");
  label.setAttribute("text-anchor", "middle");
  label.setAttribute("class", "marker-label");
  label.textContent = volc.name.split(" (")[0];

  group.appendChild(pulse);
  group.appendChild(core);
  group.appendChild(label);
  markersLayer.appendChild(group);

  gsap.to(pulse, {
    scale: 1.85,
    opacity: 0,
    duration: 1.8,
    repeat: -1,
    delay: index * 0.25,
    ease: "power1.out"
  });

  group.addEventListener("click", () => selectVolcano(index, true));
});

function selectVolcano(index, shouldZoom = true) {
  activePlaceIndex = (index + volcanoes.length) % volcanoes.length;
  const volc = volcanoes[activePlaceIndex];

  document.querySelectorAll(".map-marker").forEach((m, idx) => {
    m.classList.toggle("is-selected", idx === activePlaceIndex);
  });

  gsap.to(mapCard, {
    y: 10,
    opacity: 0.35,
    duration: 0.18,
    onComplete: () => {
      placePhoto.dataset.fallbackTitle = volc.name;
      placePhoto.src = volc.photo;
      placePhoto.alt = volc.name;
      placeHeight.textContent = volc.height;
      placeCoords.textContent = volc.coords;
      placeTitle.textContent = volc.name;
      placeDesc.textContent = volc.desc;
      placeStep.textContent = `${activePlaceIndex + 1} / ${volcanoes.length}`;

      gsap.to(mapCard, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
    }
  });

  if (shouldZoom) {
    const scale = 1.55;
    const targetX = 460 - volc.x * scale;
    const targetY = 300 - volc.y * scale;
    gsap.to(mapViewport, {
      x: targetX,
      y: targetY,
      scale: scale,
      duration: 1.05,
      ease: "power3.inOut",
      transformOrigin: "0 0"
    });
  }
}

document.getElementById("prev-place-btn").addEventListener("click", () => {
  selectVolcano(activePlaceIndex - 1, true);
});

document.getElementById("next-place-btn").addEventListener("click", () => {
  selectVolcano(activePlaceIndex + 1, true);
});

document.getElementById("reset-map-btn").addEventListener("click", () => {
  gsap.to(mapViewport, {
    x: 0,
    y: 0,
    scale: 1,
    duration: 0.95,
    ease: "power3.inOut"
  });
});

selectVolcano(activePlaceIndex, false);