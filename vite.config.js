import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Data disimpan di memori server Vite: hilang kalau server dimatikan
function voting() {
  let data = { calon: [], selesai: false };

  async function tangani(req, res) {
    const [path] = req.url.split("?");
    const kirim = (isi = data, status = 200) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(isi));
    };
    const tolak = (pesan) => kirim({ pesan }, 400);
    const [, aksi, id] = path.split("/");
    const route = `${req.method} ${aksi}`;

    if (route === "GET data") return kirim();
    if (route === "POST selesai") {
      if (!data.calon.some((c) => c.suara > 0)) return tolak("Belum ada suara masuk.");
      data.selesai = true;
      return kirim();
    }
    if (route === "POST reset") {
      data.calon.forEach((c) => (c.suara = 0));
      data.selesai = false;
      return kirim();
    }
    if (data.selesai) return tolak("Voting sudah selesai.");

    if (route === "POST calon") {
      let teks = "";
      req.setEncoding("utf8");
      for await (const potongan of req) teks += potongan;
      const nama = String(JSON.parse(teks || "{}").nama ?? "").trim();
      if (!nama) return tolak("Isi nama calon dulu.");
      if (data.calon.some((c) => c.nama.toLowerCase() === nama.toLowerCase()))
        return tolak("Nama calon itu sudah ada.");
      data.calon.push({ id: Date.now(), nama, suara: 0 });
      return kirim();
    }
    if (route === "POST pilih") {
      const c = data.calon.find((x) => x.id === Number(id));
      if (!c) return tolak("Calon tidak ditemukan.");
      c.suara += 1;
      return kirim();
    }
    if (route === "DELETE calon") {
      data.calon = data.calon.filter((c) => c.id !== Number(id));
      return kirim();
    }
    tolak("Alamat tidak dikenal.");
  }

  const pasang = (server) => {
    server.middlewares.use("/api", (req, res, next) => tangani(req, res).catch(next));
  };

  return { name: "voting", configureServer: pasang, configurePreviewServer: pasang };
}

export default defineConfig({
  plugins: [react(), voting()],
});