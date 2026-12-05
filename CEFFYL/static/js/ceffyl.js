// Video gallery: one tab per benchmark, one button per video; swaps the <video> source.
const BENCHMARKS = [
  { key: "horse10", name: "Horse10", model: "CEFFYL-Horse", videos: [] },
  { key: "sg_horse", name: "SG Horse", model: "CEFFYL-Horse", videos: [] },
  { key: "sg_dog", name: "SG Dog", model: "CEFFYL-Dog", videos: [] },
  { key: "sg_cat", name: "SG Cat", model: "CEFFYL-Cat", videos: [] },
];
// one entry per mp4 in static/videos: {file, label}
const VIDEOS = {
  horse10: [
    { file: "horse10__GreyHorseLightandShadow.mp4", label: "Grey horse, light and shadow" },
    { file: "horse10__Twohorsesinvideoonemoving.mp4", label: "Two horses, one moving" },
  ],
  sg_horse: [
    { file: "sg_horse__dressage_001_Left_152.mp4", label: "Dressage" },
    { file: "sg_horse__jumping_florida_2014_Right_10.mp4", label: "Show jumping" },
  ],
  sg_dog: [
    { file: "sg_dog__ciEYbjQDvIw_0007-0051.mp4", label: "Dog 1" },
    { file: "sg_dog__kkBcfMUc-ew_0008-0049.mp4", label: "Dog 2" },
  ],
  sg_cat: [
    { file: "sg_cat__TyaSe3GLdlw_30-47s.mp4", label: "Cat 1" },
    { file: "sg_cat__LK4pZyvJt3k_2-26s.mp4", label: "Cat 2" },
  ],
};

(function () {
  const tabs = document.getElementById("bench-tabs");
  const buttons = document.getElementById("video-buttons");
  const video = document.getElementById("result-video");
  const note = document.getElementById("video-note");

  function playVideo(bench, i) {
    const v = VIDEOS[bench.key][i];
    [...buttons.children].forEach((b, j) => b.classList.toggle("is-selected", j === i));
    video.src = "static/videos/" + v.file;
    video.load();
    video.play().catch(() => {});
    note.textContent = bench.name + ": AllTracker (crop input) vs. " + bench.model + " vs. CEFFYL-Joint";
  }

  function selectBench(k) {
    const bench = BENCHMARKS[k];
    [...tabs.children].forEach((li, j) => li.classList.toggle("is-active", j === k));
    buttons.innerHTML = "";
    VIDEOS[bench.key].forEach((v, i) => {
      const b = document.createElement("button");
      b.className = "button is-rounded";
      b.textContent = v.label;
      b.onclick = () => playVideo(bench, i);
      buttons.appendChild(b);
    });
    if (VIDEOS[bench.key].length) playVideo(bench, 0);
  }

  BENCHMARKS.forEach((bench, k) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.textContent = bench.name;
    a.onclick = () => selectBench(k);
    li.appendChild(a);
    tabs.appendChild(li);
  });
  selectBench(1);
})();

// Showground annotation carousel: one clip per video, 3 visible at a time (1 on narrow screens), prev / next buttons.
// Only the visible clips are loaded and played.
const SG_VIDEOS = {
  horse: [
    "dressage_001_Left_152", "jumping_billy_twomey_2014_Left_1", "jumping_billy_twomey_2014_Right_53",
    "jumping_brno_001_Left_6", "jumping_brno_001_Right_43", "jumping_brno_004_Left_0", "jumping_brno_004_Right_36",
    "jumping_florida_2014_Left_39", "jumping_florida_2014_Right_10", "jumping_roger_bost_2014_Right_1",
  ],
  dog: [
    "9njRbGad_HA_0000-0026", "BbhuRkGLyto_0008-0023", "HRb5KjzO_Zo_0031-0056", "HTifREV82gY_0008-0034",
    "K7EdE7vwFn4_0004-0041", "M_ptAZRXttM_0012-0033", "bUdvy7iXpvI_0013-0054", "bUdvy7iXpvI_0070-0103",
    "ciEYbjQDvIw_0007-0051", "kkBcfMUc-ew_0008-0049",
  ],
  cat: [
    "25_fIVYBm3s_25-50s", "HLXkQTAX4zQ_12-35s", "HlzBGfAEKwA_19-33s", "IZ2Jf1WRfGc_24.3-55s", "IZ2Jf1WRfGc_5-19s",
    "Id6Kiu0t7P4_24-41s", "LK4pZyvJt3k_2-26s", "PjBcaPYJPqg_29-67s", "TyaSe3GLdlw_30-47s", "VnEF9uZ32xc_0-21s",
  ],
};
const SG_NAMES = { horse: "SG Horse", dog: "SG Dog", cat: "SG Cat" };
const SG_PLAYBACK_RATE = 1;  // clips are encoded at 30 fps (every video frame; points on the annotated frames)

(function () {
  const track = document.getElementById("sg-track");
  if (!track) return;
  const counter = document.getElementById("sg-counter");
  const items = [];
  Object.entries(SG_VIDEOS).forEach(([sp, seqs]) => seqs.forEach((seq) => {
    const item = document.createElement("div");
    item.className = "sg-item";
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
    v.defaultPlaybackRate = SG_PLAYBACK_RATE;
    v.addEventListener("loadedmetadata", () => { v.playbackRate = SG_PLAYBACK_RATE; });
    v.dataset.src = `static/videos/showground_allframes/${sp}__${seq}.mp4`;
    const label = document.createElement("div");
    label.className = "sg-label";
    label.textContent = `${SG_NAMES[sp]} · ${seq}`;
    item.appendChild(v); item.appendChild(label);
    track.appendChild(item);
    items.push(v);
  }));

  let start = 0;
  const perView = () => (window.innerWidth < 768 ? 1 : 3);

  function show() {
    const n = perView();
    const pages = Math.ceil(items.length / n);
    start = ((start % (pages * n)) + pages * n) % (pages * n);       // wrap around at both ends
    track.style.transform = `translateX(-${(start / n) * 100}%)`;
    items.forEach((v, i) => {
      if (i >= start && i < start + n) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
    counter.textContent = `${start + 1}–${Math.min(start + n, items.length)} of ${items.length}`;
  }

  document.getElementById("sg-prev").onclick = () => { start -= perView(); show(); };
  document.getElementById("sg-next").onclick = () => { start += perView(); show(); };
  window.addEventListener("resize", () => { start -= start % perView(); show(); });
  show();
})();
