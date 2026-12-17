import { useEffect, useState } from "react";

const css = `
.vrt{--bg:#eef3ef;--card:#fff;--ink:#16302a;--muted:#5c736c;--green:#17694f;--red:#c8382e;
  min-height:100vh;background:var(--bg);color:var(--ink);padding:24px 16px;
  font-family:'Trebuchet MS',system-ui,sans-serif;box-sizing:border-box}
.vrt *{box-sizing:border-box}
.vrt main{max-width:620px;margin:0 auto}
.vrt h1{margin:0;font-size:2rem;border-bottom:6px solid var(--red);padding-bottom:10px}
.vrt p{color:var(--muted)}
.vrt form{display:flex;gap:8px;margin:20px 0}
.vrt input{flex:1;min-width:0;padding:12px;border:2px solid #b9cbc3;border-radius:8px;font-size:1rem;background:var(--card);color:var(--ink)}
.vrt button{font:inherit;cursor:pointer;border-radius:8px;border:0;padding:12px 16px;background:var(--green);color:#fff;font-weight:bold}
.vrt button:focus-visible,.vrt input:focus-visible{outline:3px solid var(--red);outline-offset:2px}
.vrt ul{list-style:none;padding:0;margin:0}
.vrt li{background:var(--card);border:2px solid var(--ink);border-radius:10px;padding:14px;margin-bottom:12px}
.vrt .baris{display:flex;justify-content:space-between;align-items:center;gap:12px}
.vrt .nama{font-size:1.2rem;font-weight:bold;overflow-wrap:anywhere}
.vrt .bar{height:12px;background:#dfe8e3;border-radius:6px;margin:10px 0;overflow:hidden}
.vrt .isi{height:100%;background:var(--red);transition:width .3s}
.vrt .link{background:none;color:var(--muted);padding:4px 0;font-weight:normal;text-decoration:underline}
.vrt .bahaya{background:var(--red)}
.vrt .menang{text-align:center;background:var(--ink);color:#fff;border-radius:12px;padding:24px;margin:20px 0;animation:muncul .7s cubic-bezier(.2,1.6,.4,1)}
.vrt .menang strong{display:block;font-size:2rem;margin:8px 0;overflow-wrap:anywhere}
.vrt .piala{font-size:4rem}
.vrt .konfeti{position:fixed;top:-20px;width:10px;height:16px;pointer-events:none;animation:jatuh 3s linear forwards}
@keyframes muncul{from{transform:scale(.3);opacity:0}}
@keyframes jatuh{to{transform:translateY(110vh) rotate(720deg)}}
@media (prefers-reduced-motion:reduce){.vrt .menang{animation:none}.vrt .konfeti{display:none}}
`;

export default function VotingRT() {
  const [{ calon, selesai }, setData] = useState({ calon: [], selesai: false });
  const [nama, setNama] = useState("");
  const [pesan, setPesan] = useState("");
  const [yakin, setYakin] = useState("");

  const panggil = async (url, method = "GET", isi) => {
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: isi && JSON.stringify(isi),
      });
      const hasil = await res.json();
      if (!res.ok) {
        setPesan(hasil.pesan);
        return false;
      }
      setData(hasil);
      return true;
    } catch {
      setPesan("Server tidak bisa dihubungi. Pastikan server.js sudah jalan.");
      return false;
    }
  };

  useEffect(() => {
    panggil("/api/data");
    const timer = setInterval(() => panggil("/api/data"), 3000);
    return () => clearInterval(timer);
  }, []);

  const total = calon.reduce((jumlah, c) => jumlah + c.suara, 0);
  const tertinggi = Math.max(0, ...calon.map((c) => c.suara));
  const pemenang = calon.filter((c) => c.suara === tertinggi);

  const tambahCalon = async (e) => {
    e.preventDefault();
    if (await panggil("/api/calon", "POST", { nama })) {
      setNama("");
      setPesan("");
    }
  };

  const pilih = async (c) => {
    if (await panggil(`/api/pilih/${c.id}`, "POST"))
      setPesan(`Suara untuk ${c.nama} masuk.`);
  };

  const jalankan = async () => {
    if (await panggil(`/api/${yakin}`, "POST")) setPesan("");
    setYakin("");
  };

  return (
    <div className="vrt">
      <style>{css}</style>
      <main>
        <h1>Pemilihan Ketua RT</h1>
        <p>Tambahkan calon, lalu tekan tombol Pilih untuk memberi 1 suara.</p>

        {selesai && (
          <>
            {Array.from({ length: 60 }, (_, i) => (
              <span
                key={i}
                className="konfeti"
                style={{
                  left: `${(i * 37) % 100}%`,
                  background: ["#c8382e", "#f2b705", "#17694f", "#2f7de1"][i % 4],
                  animationDelay: `${(i % 15) * 0.15}s`,
                }}
              />
            ))}
            <div className="menang">
              <div className="piala">🏆</div>
              {pemenang.length === 1 ? "Selamat kepada Ketua RT terpilih" : "Hasilnya seri antara"}
              <strong>{pemenang.map((c) => c.nama).join(" & ")}</strong>
              {tertinggi} suara dari total {total} suara
            </div>
          </>
        )}

        {!selesai && <form onSubmit={tambahCalon}>
          <input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama calon ketua RT"
            aria-label="Nama calon ketua RT"
          />
          <button type="submit">Tambah calon</button>
        </form>}

        <p role="status">{pesan}</p>

        {calon.length === 0 ? (
          <p>Belum ada calon. Ketik nama di atas untuk menambahkan.</p>
        ) : (
          <>
            <ul>
              {calon.map((c) => {
                const persen = total ? Math.round((c.suara / total) * 100) : 0;
                return (
                  <li key={c.id}>
                    <div className="baris">
                      <span className="nama">{c.nama}</span>
                      {!selesai && <button onClick={() => pilih(c)}>Pilih</button>}
                    </div>
                    <div className="bar">
                      <div className="isi" style={{ width: `${persen}%` }} />
                    </div>
                    <div className="baris">
                      <span>{c.suara} suara ({persen}%)</span>
                      {!selesai && (
                        <button className="link" onClick={() => panggil(`/api/calon/${c.id}`, "DELETE")}>
                          Hapus
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p>Total suara masuk: {total}</p>
            {yakin ? (
              <>
                <button className="bahaya" onClick={jalankan}>
                  {yakin === "selesai" ? "Ya, selesaikan voting" : "Ya, reset suara"}
                </button>{" "}
                <button className="link" onClick={() => setYakin("")}>Batal</button>
              </>
            ) : (
              <>
                {!selesai && <button onClick={() => setYakin("selesai")}>Selesaikan voting</button>}{" "}
                <button className="link" onClick={() => setYakin("reset")}>Reset semua suara</button>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}