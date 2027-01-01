// Plays the station on a flyer page. A live DJ on the station comes first, then the 24/7 Live365 stream.
(() => {
  const STREAM = "https://streaming.live365.com/a20300";
  const STATION = "https://browntreearthouseradio.com/port/5017/api/";
  const $ = id => document.getElementById(id), btn = $("play");
  const audio = new Audio(); audio.preload = "none";
  let want = false, dj = false, timer;
  const get = u => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject());
  const say = t => { $("track").textContent = t; };
  const paint = () => {
    document.body.classList.toggle("on", want);
    $("ico").setAttribute("d", want ? "M7 7h10v10H7z" : "M8 5v14l11-7z");
    btn.setAttribute("aria-label", want ? "Stop the station" : "Play the station live");
  };
  async function now() {
    try { dj = !!(await get(STATION + "station")).live; } catch { dj = false; }
    if (!want || audio.paused) return;
    if (dj) return say("Live DJ on air");
    try { const t = (await get("https://api.live365.com/station/a20300"))["current-track"]; say(t && t.title ? `${t.title}, ${t.artist}` : "Live now"); } catch { say("Live now"); }
  }
  const load = src => { audio.src = src; return audio.play(); };
  function stop(msg) { want = false; clearInterval(timer); audio.pause(); audio.removeAttribute("src"); audio.load(); paint(); say(msg || "Press play to listen live"); }
  btn.onclick = () => {
    if (want) return stop();
    want = true; paint(); say("Connecting...");
    load(dj ? STATION + "live/audio" : STREAM)
      .catch(() => want && dj ? load(STREAM) : Promise.reject())
      .catch(() => want && stop("Could not connect. Press play to try again."));
    clearInterval(timer); timer = setInterval(now, 20000);
  };
  audio.onplaying = now;
  audio.onended = audio.onerror = () => { if (want && audio.src && audio.error) stop("The stream dropped. Press play to rejoin."); };
  now();
})();
