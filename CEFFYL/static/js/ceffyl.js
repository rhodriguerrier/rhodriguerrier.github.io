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
