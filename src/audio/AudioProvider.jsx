import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PlayerContext, TimeContext } from "./context";
import { clampSeek, endedAction, nextIndex, nextRepeat, previousAction, REPEAT } from "./queue";
import { clearSession, setHandlers, setMetadata, setPositionState, SKIP_SECONDS, setPlaybackState } from "./mediaSession";

// One HTMLAudioElement for the whole site, owned here so playback survives route
// changes. Behaviour follows the app's GlobalAudioPlayerBloc (see docs/web_rebuild_plan.md).

const KEY = "audio-settings";
const RATE_KEY = "audiobook-rate";
const SLEEP_FADE_MS = 8000;

// Audiobook chapters always play in order at the listener's chosen speed; music keeps
// shuffle, repeat and normal speed.
const isBook = (track) => track?.kind === "audiobook";

function loadRate() {
  try {
    const r = Number(localStorage.getItem(RATE_KEY));
    return r >= 0.5 && r <= 3 ? r : 1;
  } catch {
    return 1;
  }
}
const DEFAULT_PREFS = { shuffle: false, repeat: "off" };
const EMPTY_QUEUE = { categoryId: null, tracks: [] };
const EMPTY_TIME = { position: 0, duration: 0, buffered: 0 };

function loadPrefs() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && REPEAT.includes(v.repeat)) return { shuffle: v.shuffle === true, repeat: v.repeat };
  } catch {
    // ignore
  }
  return DEFAULT_PREFS;
}

export default function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const [queue, setQueue] = useState(EMPTY_QUEUE);
  const [index, setIndex] = useState(-1);
  const [status, setStatusState] = useState("idle"); // idle | loading | playing | paused | error
  const [direction, setDirection] = useState(1); // 1 = moved forward, -1 = moved back (for slide animations)
  const [prefs, setPrefs] = useState(loadPrefs);
  const [time, setTime] = useState(EMPTY_TIME);
  const [bookRate, setBookRate] = useState(loadRate);
  // null | { mode: "end" } (pause when this chapter ends) | { mode: "time", until: epoch ms }
  const [sleep, setSleepState] = useState(null);

  // Latest values for event handlers and actions, which must not read stale state.
  const live = useRef(null);
  if (live.current === null) {
    live.current = { queue: EMPTY_QUEUE, index: -1, status: "idle", prefs, lastPosition: 0, resumeAt: null, bookRate, sleep: null };
  }

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "metadata";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  // Shuffle and repeat for what is playing now: audiobooks ignore them.
  const rules = useCallback(() => {
    const L = live.current;
    return isBook(L.queue.tracks[L.index]) ? { shuffle: false, repeat: "off" } : L.prefs;
  }, []);

  // A new source resets the speed to defaultPlaybackRate, so set both.
  const applyTrackSettings = useCallback(
    (track) => {
      const audio = getAudio();
      const rate = isBook(track) ? live.current.bookRate : 1;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
      audio.loop = !isBook(track) && live.current.prefs.repeat === "one";
    },
    [getAudio],
  );

  const setSleepMode = useCallback((value) => {
    live.current.sleep = value;
    setSleepState(value);
  }, []);

  const setStatus = useCallback((next) => {
    if (live.current.status === next) return;
    live.current.status = next;
    setStatusState(next);
  }, []);

  const publishTime = useCallback(() => {
    const audio = getAudio();
    const position = audio.currentTime || 0;
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    let buffered = 0;
    const ranges = audio.buffered;
    for (let i = 0; i < ranges.length; i++) {
      if (ranges.start(i) <= position + 0.25 && ranges.end(i) >= position) buffered = Math.max(buffered, ranges.end(i));
    }
    setTime((prev) =>
      prev.position === position && prev.duration === duration && prev.buffered === buffered ? prev : { position, duration, buffered },
    );
  }, [getAudio]);

  const syncPosition = useCallback(() => {
    const audio = getAudio();
    setPositionState(audio.duration, audio.currentTime, audio.playbackRate);
  }, [getAudio]);

  // play() must run synchronously inside the user's tap for iPhone Safari, so
  // callers invoke these directly from their handlers.
  const requestPlay = useCallback(
    (audio) => {
      const result = audio.play();
      if (result && typeof result.catch === "function") {
        result.catch((err) => {
          if (err?.name === "AbortError") return; // replaced by a newer load or a pause
          if (err?.name === "NotAllowedError") {
            setStatus("paused"); // the browser wants a tap
            return;
          }
          live.current.resumeAt ??= live.current.lastPosition;
          setStatus("error");
        });
      }
    },
    [setStatus],
  );

  const commitQueue = useCallback((tracks, categoryId) => {
    const L = live.current;
    if (L.queue.tracks === tracks && L.queue.categoryId === categoryId) return;
    L.queue = { categoryId, tracks };
    setQueue(L.queue);
  }, []);

  const startTrack = useCallback(
    (i, { autoplay, dir = 1, resumeAt = null }) => {
      const L = live.current;
      const track = L.queue.tracks[i];
      if (!track) return;
      const audio = getAudio();
      L.index = i;
      L.lastPosition = resumeAt ?? 0;
      L.resumeAt = resumeAt;
      setIndex(i);
      setDirection(dir);
      setTime(EMPTY_TIME);
      setStatus(autoplay ? "loading" : "paused");
      audio.src = track.audioUrl;
      applyTrackSettings(track);
      setMetadata(track);
      if (autoplay) requestPlay(audio);
    },
    [applyTrackSettings, getAudio, requestPlay, setStatus],
  );

  // End of the list with Repeat off: stay on the last track, paused at 0:00, so it can be replayed.
  const stopAtEnd = useCallback(() => {
    const audio = getAudio();
    audio.pause();
    audio.currentTime = 0;
    live.current.lastPosition = 0;
    setTime((prev) => ({ ...prev, position: 0 }));
    setStatus("paused");
    syncPosition();
  }, [getAudio, setStatus, syncPosition]);

  const retry = useCallback(() => {
    const L = live.current;
    const track = L.queue.tracks[L.index];
    if (!track) return;
    const audio = getAudio();
    L.resumeAt ??= L.lastPosition;
    setStatus("loading");
    audio.src = track.audioUrl;
    requestPlay(audio);
  }, [getAudio, requestPlay, setStatus]);

  // at: start from this many seconds (audiobooks resume where the listener stopped).
  const play = useCallback(
    (tracks, i, { fresh = false, at = null } = {}) => {
      const track = tracks[i];
      if (!track) return;
      const L = live.current;
      const current = L.queue.tracks[L.index];
      const same = Boolean(current) && current.id === track.id && current.categoryId === track.categoryId;
      commitQueue(tracks, track.categoryId);
      if (same && !fresh) {
        // Already loaded: just resume.
        L.index = i;
        setIndex(i);
        const audio = getAudio();
        if (at != null) {
          audio.currentTime = clampSeek(at, audio.duration);
          L.lastPosition = audio.currentTime;
        }
        if (L.status === "error") retry();
        else if (audio.paused) requestPlay(audio);
        return;
      }
      startTrack(i, { autoplay: true, dir: i >= L.index ? 1 : -1, resumeAt: at });
    },
    [commitQueue, getAudio, requestPlay, retry, startTrack],
  );

  // Loads a track without playing it (a shared player link).
  const load = useCallback(
    (tracks, i, { at = null } = {}) => {
      const track = tracks[i];
      if (!track) return;
      commitQueue(tracks, track.categoryId);
      startTrack(i, { autoplay: false, resumeAt: at });
    },
    [commitQueue, startTrack],
  );

  const toggle = useCallback(() => {
    const L = live.current;
    if (L.index < 0) return;
    if (L.status === "error") {
      retry();
      return;
    }
    const audio = getAudio();
    if (audio.paused) requestPlay(audio);
    else audio.pause();
  }, [getAudio, requestPlay, retry]);

  const next = useCallback(() => {
    const L = live.current;
    if (L.index < 0) return;
    const { shuffle, repeat } = rules();
    const target = nextIndex({ index: L.index, length: L.queue.tracks.length, shuffle, repeat, random: Math.random() });
    if (target === null) stopAtEnd();
    else startTrack(target, { autoplay: true, dir: 1 });
  }, [rules, startTrack, stopAtEnd]);

  const seek = useCallback(
    (seconds) => {
      const L = live.current;
      if (L.index < 0) return;
      const audio = getAudio();
      audio.currentTime = clampSeek(seconds, audio.duration);
      L.lastPosition = audio.currentTime;
      if (L.status === "error") L.resumeAt = L.lastPosition;
      publishTime();
      syncPosition();
    },
    [getAudio, publishTime, syncPosition],
  );

  const previous = useCallback(() => {
    const L = live.current;
    if (L.index < 0) return;
    const audio = getAudio();
    const action = previousAction({
      position: audio.currentTime,
      index: L.index,
      length: L.queue.tracks.length,
      shuffle: rules().shuffle,
      random: Math.random(),
    });
    if (action.restart) seek(0);
    else startTrack(action.index, { autoplay: true, dir: -1 });
  }, [getAudio, rules, seek, startTrack]);

  const skip = useCallback(
    (seconds) => {
      const L = live.current;
      if (L.index < 0) return;
      const base = L.status === "error" ? L.lastPosition : getAudio().currentTime;
      seek(base + seconds);
    },
    [getAudio, seek],
  );

  const updatePrefs = useCallback((patch) => {
    const merged = { ...live.current.prefs, ...patch };
    live.current.prefs = merged;
    setPrefs(merged);
  }, []);
  const toggleShuffle = useCallback(() => updatePrefs({ shuffle: !live.current.prefs.shuffle }), [updatePrefs]);
  const setShuffle = useCallback((on) => updatePrefs({ shuffle: Boolean(on) }), [updatePrefs]);
  const cycleRepeat = useCallback(() => updatePrefs({ repeat: nextRepeat(live.current.prefs.repeat) }), [updatePrefs]);

  // Audiobook speed, remembered on this device. Music always plays at normal speed.
  const setRate = useCallback(
    (rate) => {
      const L = live.current;
      L.bookRate = rate;
      setBookRate(rate);
      if (isBook(L.queue.tracks[L.index])) {
        const audio = getAudio();
        audio.defaultPlaybackRate = rate;
        audio.playbackRate = rate;
        syncPosition();
      }
    },
    [getAudio, syncPosition],
  );

  // The exact current time, for screens that follow the audio every frame
  // (TimeContext only updates a few times a second).
  const position = useCallback(() => getAudio().currentTime || 0, [getAudio]);

  // Sleep timer: minutes (a number), "end" (pause when this chapter ends), or null to cancel.
  const setSleep = useCallback(
    (value) => {
      const audio = getAudio();
      audio.volume = 1;
      if (value === "end") setSleepMode({ mode: "end" });
      else if (typeof value === "number" && value > 0) setSleepMode({ mode: "time", until: Date.now() + value * 60000 });
      else setSleepMode(null);
    },
    [getAudio, setSleepMode],
  );

  // Pause, reset and clear the queue; the mini player slides away.
  const stop = useCallback(() => {
    const L = live.current;
    const audio = getAudio();
    L.queue = EMPTY_QUEUE;
    L.index = -1;
    L.lastPosition = 0;
    L.resumeAt = null;
    L.status = "idle";
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setQueue(EMPTY_QUEUE);
    setIndex(-1);
    setStatusState("idle");
    setTime(EMPTY_TIME);
    setSleepMode(null);
    audio.volume = 1;
    clearSession();
  }, [getAudio, setSleepMode]);

  const current = useCallback(() => {
    const L = live.current;
    return { track: L.queue.tracks[L.index] ?? null, index: L.index, queue: L.queue };
  }, []);

  // Element events -> state, plus lock-screen controls and reconnect.
  useEffect(() => {
    const audio = getAudio();
    const L = live.current;
    const active = () => L.index >= 0;

    const events = {
      loadstart: () => {
        if (active() && !audio.paused) setStatus("loading");
      },
      waiting: () => {
        if (active() && !audio.paused) setStatus("loading");
      },
      play: () => {
        if (active() && audio.readyState < 3) setStatus("loading");
      },
      playing: () => {
        if (!active()) return;
        setStatus("playing");
        syncPosition();
      },
      pause: () => {
        // A track that has just ended fires pause then ended; ended decides what happens next.
        if (!active() || audio.ended || L.status === "error") return;
        setStatus("paused");
        syncPosition();
      },
      ended: () => {
        if (!active()) return;
        if (L.sleep?.mode === "end") {
          // Sleep at the end of this chapter: stop here, with the next one ready to resume.
          setSleepMode(null);
          const following = L.index + 1 < L.queue.tracks.length && isBook(L.queue.tracks[L.index]);
          if (following) startTrack(L.index + 1, { autoplay: false, dir: 1 });
          else stopAtEnd();
          return;
        }
        const { shuffle, repeat } = rules();
        const action = endedAction({
          repeat,
          index: L.index,
          length: L.queue.tracks.length,
          shuffle,
          random: Math.random(),
        });
        if (action === "replay") {
          audio.currentTime = 0;
          requestPlay(audio);
        } else if (action === "stop") {
          stopAtEnd();
        } else {
          startTrack(action.index, { autoplay: true, dir: 1 });
        }
      },
      error: () => {
        // Clearing the source (stop) also raises an error event: ignore it.
        if (!active() || !audio.getAttribute("src")) return;
        L.resumeAt ??= L.lastPosition;
        setStatus("error");
      },
      loadedmetadata: () => {
        if (!active()) return;
        if (L.resumeAt != null && L.resumeAt > 0) {
          audio.currentTime = clampSeek(L.resumeAt, audio.duration);
        }
        audio.playbackRate = audio.defaultPlaybackRate;
        L.resumeAt = null;
        publishTime();
        syncPosition();
      },
      timeupdate: () => {
        if (L.status !== "error") L.lastPosition = audio.currentTime;
        publishTime();
      },
      durationchange: () => {
        publishTime();
        syncPosition();
      },
      progress: () => publishTime(),
      seeked: () => {
        publishTime();
        syncPosition();
      },
    };
    for (const [name, handler] of Object.entries(events)) audio.addEventListener(name, handler);

    const onOnline = () => {
      if (L.status === "error") retry();
    };
    window.addEventListener("online", onOnline);

    const removeHandlers = setHandlers({
      play: () => {
        if (!active()) return;
        if (L.status === "error") retry();
        else if (audio.paused) requestPlay(audio);
      },
      pause: () => audio.pause(),
      previoustrack: previous,
      nexttrack: next,
      seekto: (details) => {
        if (typeof details?.seekTime === "number") seek(details.seekTime);
      },
      seekbackward: (details) => skip(-(details?.seekOffset || SKIP_SECONDS)),
      seekforward: (details) => skip(details?.seekOffset || SKIP_SECONDS),
    });

    return () => {
      for (const [name, handler] of Object.entries(events)) audio.removeEventListener(name, handler);
      window.removeEventListener("online", onOnline);
      removeHandlers();
      audio.pause();
    };
  }, [getAudio, next, previous, publishTime, requestPlay, retry, rules, seek, setSleepMode, setStatus, skip, startTrack, stopAtEnd, syncPosition]);

  const track = index >= 0 ? (queue.tracks[index] ?? null) : null;

  // Repeat One loops natively, which also keeps going with the screen locked. Never for audiobooks.
  useEffect(() => {
    getAudio().loop = prefs.repeat === "one" && !isBook(track);
  }, [getAudio, prefs.repeat, track]);

  // Timed sleep: the volume fades out over the last few seconds, then playback pauses.
  useEffect(() => {
    if (sleep?.mode !== "time") return undefined;
    const audio = getAudio();
    let raf = 0;
    const fade = () => {
      const left = sleep.until - Date.now();
      if (left <= 0) {
        audio.pause();
        audio.volume = 1;
        setSleepMode(null);
        return;
      }
      audio.volume = Math.min(1, left / SLEEP_FADE_MS) ** 2;
      raf = requestAnimationFrame(fade);
    };
    // Animation frames stop in a background tab, so a timer also ends it on time.
    const startFade = setTimeout(() => (raf = requestAnimationFrame(fade)), Math.max(0, sleep.until - Date.now() - SLEEP_FADE_MS));
    const end = setTimeout(fade, Math.max(0, sleep.until - Date.now()) + 50);
    return () => {
      clearTimeout(startFade);
      clearTimeout(end);
      cancelAnimationFrame(raf);
      audio.volume = 1;
    };
  }, [getAudio, sleep, setSleepMode]);

  useEffect(() => {
    try {
      localStorage.setItem(RATE_KEY, String(bookRate));
    } catch {
      // ignore
    }
  }, [bookRate]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  useEffect(() => {
    setPlaybackState(status);
  }, [status]);

  const actions = useMemo(
    () => ({ play, load, toggle, next, previous, seek, skip, toggleShuffle, setShuffle, cycleRepeat, stop, retry, current, setRate, position, setSleep }),
    [play, load, toggle, next, previous, seek, skip, toggleShuffle, setShuffle, cycleRepeat, stop, retry, current, setRate, position, setSleep],
  );

  const player = useMemo(
    () => ({ queue, index, track, status, direction, shuffle: prefs.shuffle, repeat: prefs.repeat, bookRate, sleep, actions }),
    [queue, index, track, status, direction, prefs, bookRate, sleep, actions],
  );

  return (
    <PlayerContext.Provider value={player}>
      <TimeContext.Provider value={time}>{children}</TimeContext.Provider>
    </PlayerContext.Provider>
  );
}
