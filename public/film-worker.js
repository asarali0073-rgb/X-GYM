/* ------------------------------------------------------------------
   X GYM film decoder
   Demuxes the mp4 with mp4box.js, decodes every H.264 frame once with
   WebCodecs, JPEG-encodes each frame and posts it back as a Blob.
   The main thread scrubs the resulting frame cache with no seeking.
------------------------------------------------------------------- */
const FILM_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_075950_92b83b6a-b2f5-4cc9-8670-b633e9ff612d.mp4";
const MP4BOX_URL =
  "https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js";

try {
  importScripts(MP4BOX_URL);
} catch (err) {
  postMessage({ error: "mp4box load: " + err });
}

self.onmessage = (ev) => {
  if (!ev.data || ev.data.cmd !== "start") return;
  run().catch((err) =>
    postMessage({ error: String((err && err.message) || err) }),
  );
};

async function run() {
  if (typeof MP4Box === "undefined") throw new Error("mp4box unavailable");

  const res = await fetch(FILM_URL, { mode: "cors" });
  if (!res.ok) throw new Error("film HTTP " + res.status);
  const buf = await res.arrayBuffer();
  buf.fileStart = 0;

  const file = MP4Box.createFile();
  let info = null;
  let resolveReady;
  const ready = new Promise((r) => (resolveReady = r));
  const samples = [];

  file.onReady = (i) => {
    info = i;
    resolveReady(i);
  };
  file.onSamples = (id, user, list) => {
    for (let i = 0; i < list.length; i++) samples.push(list[i]);
  };
  file.onError = (e) => postMessage({ error: "demux: " + e });

  file.appendBuffer(buf);
  file.flush();
  await ready;
  if (!info) throw new Error("no movie");

  const track = info.videoTracks && info.videoTracks[0];
  if (!track) throw new Error("no video track");

  file.setExtractionOptions(track.id, null, { nbSamples: 1e6 });
  file.start();
  await new Promise((r) => setTimeout(r, 0));
  if (!samples.length) throw new Error("no samples");

  /* avcC description (payload after the 8 byte box header) */
  let description;
  try {
    const trak = file.getTrackById(track.id);
    const entries = trak.mdia.minf.stbl.stsd.entries;
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (entry.avcC) {
        const ds = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        entry.avcC.write(ds);
        description = new Uint8Array(ds.buffer, 8, ds.getPosition() - 8);
        break;
      }
    }
  } catch (err) {
    /* no description — try without */
  }

  const n = samples.length;
  const duration = track.duration / track.timescale;
  const fps = duration > 0 ? n / duration : 25;
  postMessage({ meta: { n, fps } });

  const tsIndex = new Map();
  for (let i = 0; i < n; i++) {
    const s = samples[i];
    tsIndex.set(Math.round((s.cts * 1e6) / s.timescale), i);
  }

  /* ------------------------------------------------------------ encoder */
  const queue = [];
  let pumping = false;
  let outCount = 0;

  const drain = async () => {
    while (queue.length || pumping) {
      await new Promise((r) => setTimeout(r, 3));
    }
  };

  const pump = async () => {
    if (pumping) return;
    pumping = true;
    try {
      while (queue.length) {
        const frame = queue.shift();
        const oc = new OffscreenCanvas(1280, 720);
        const octx = oc.getContext("2d", { willReadFrequently: true });
        octx.drawImage(frame, 0, 0, 1280, 720);
        const ts = frame.timestamp;
        frame.close();
        let blob;
        try {
          blob = await oc.convertToBlob({
            type: "image/jpeg",
            quality: 0.86,
          });
        } catch (err) {
          postMessage({ error: "encode: " + err });
          queue.length = 0;
          break;
        }
        const idx = tsIndex.has(ts) ? tsIndex.get(ts) : outCount;
        outCount++;
        postMessage({ i: idx, blob });
      }
    } finally {
      pumping = false;
    }
  };

  /* ------------------------------------------------------------ decoder */
  const decoder = new VideoDecoder({
    output: (frame) => {
      queue.push(frame);
      pump();
    },
    error: (e) => postMessage({ error: "decode: " + e.message }),
  });

  decoder.configure({
    codec: track.codec,
    description,
    codedWidth: track.video.width,
    codedHeight: track.video.height,
    optimizeForLatency: true,
  });

  for (let i = 0; i < n; i++) {
    const s = samples[i];
    const ts = Math.round((s.cts * 1e6) / s.timescale);
    decoder.decode(
      new EncodedVideoChunk({
        type: s.is_sync ? "key" : "delta",
        timestamp: ts,
        duration: Math.round((s.duration * 1e6) / s.timescale),
        data: s.data,
      }),
    );
    if (queue.length > 10) await drain();
    if (i === n - 1 || samples[i + 1].is_sync) {
      await decoder.flush();
      await drain();
    }
  }

  await drain();
  decoder.close();
  postMessage({ done: true });
}
