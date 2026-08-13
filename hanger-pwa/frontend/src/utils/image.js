// Client-side image helpers: resize to a small JPEG data URL, then knock out
// a flat background via flood fill from the edges. Runs entirely in the
// browser (canvas) — no network calls, so it works the same in preview and
// in the standalone build.

export function resizeImageFile(file, maxDim = 480, quality = 0.62) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("לא הצלחתי לקרוא את התמונה"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("לא הצלחתי לקרוא את הקובץ"));
    reader.readAsDataURL(file);
  });
}

export function removeBackground(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.width, h = img.height;
        const src = document.createElement("canvas");
        src.width = w; src.height = h;
        const sctx = src.getContext("2d");
        sctx.drawImage(img, 0, 0, w, h);
        const imageData = sctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        let rs = 0, gs = 0, bs = 0, count = 0;
        const sample = (x, y) => {
          const i = (y * w + x) * 4;
          rs += data[i]; gs += data[i + 1]; bs += data[i + 2]; count++;
        };
        for (let x = 0; x < w; x += 2) { sample(x, 0); sample(x, h - 1); }
        for (let y = 0; y < h; y += 2) { sample(0, y); sample(w - 1, y); }
        const bgR = rs / count, bgG = gs / count, bgB = bs / count;

        const visited = new Uint8Array(w * h);
        const stack = [];
        const threshold = 44;
        const t2 = threshold * threshold;
        const isBg = (i) => {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          return (r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2 < t2;
        };
        const tryPush = (x, y) => {
          if (x < 0 || y < 0 || x >= w || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          if (isBg(idx * 4)) { visited[idx] = 1; stack.push(idx); }
        };
        for (let x = 0; x < w; x++) { tryPush(x, 0); tryPush(x, h - 1); }
        for (let y = 0; y < h; y++) { tryPush(0, y); tryPush(w - 1, y); }
        while (stack.length) {
          const idx = stack.pop();
          const x = idx % w, y = (idx / w) | 0;
          tryPush(x + 1, y); tryPush(x - 1, y); tryPush(x, y + 1); tryPush(x, y - 1);
        }
        for (let idx = 0; idx < w * h; idx++) {
          if (visited[idx]) data[idx * 4 + 3] = 0;
        }
        sctx.putImageData(imageData, 0, 0);

        const out = document.createElement("canvas");
        out.width = w; out.height = h;
        const octx = out.getContext("2d");
        octx.fillStyle = "#ffffff";
        octx.fillRect(0, 0, w, h);
        octx.drawImage(src, 0, 0);
        resolve(out.toDataURL("image/jpeg", 0.85));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
