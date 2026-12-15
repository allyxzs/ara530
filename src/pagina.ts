// pagina.ts — o despertador de cabeceira e o diário da noite: parede
// azul-meia-noite com estrelas, relógio redondo de sinos sobre o criado-
// mudo de madeira e a página pautada do diário ao lado. HTML/CSS/JS
// inline, sem CDN nem fonte externa. Funcional: os ponteiros marcam a
// hora de deitar escolhida (via /api/ciclos), a tabela vem de /api/demo,
// o checklist de higiene pontua na hora e a "noite rápida" calcula
// duração/eficiência via POST /api/analisar.

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 530 — Sono · cabeceira</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; font-family: Georgia, "Times New Roman", serif;
    color:#f2e7c9; padding:30px 14px 0;
    background:
      radial-gradient(2px 2px at 12% 18%, #f2e7c9 50%, transparent 51%),
      radial-gradient(2px 2px at 82% 12%, #f2e7c9 50%, transparent 51%),
      radial-gradient(1.6px 1.6px at 64% 26%, #f2e7c9 50%, transparent 51%),
      radial-gradient(1.6px 1.6px at 30% 8%, #f2e7c9 50%, transparent 51%),
      radial-gradient(2px 2px at 45% 20%, #f2e7c9 50%, transparent 51%),
      radial-gradient(900px 520px at 50% -10%, #2c3f63 0%, #1d2a44 60%, #141f33 100%); }
  .cena { max-width:980px; margin:0 auto; display:flex; gap:34px; flex-wrap:wrap;
    align-items:flex-start; justify-content:center; }
  .lado-relogio { text-align:center; padding-top:26px; }
  h1 { margin:0; font-size:40px; }
  .slogan { font-style:italic; color:#a9b8d4; margin:4px 0 18px; }
  .despertador { position:relative; width:270px; height:270px; margin:34px auto 6px; }
  .sino { position:absolute; top:-34px; width:86px; height:52px; border-radius:60px 60px 8px 8px;
    background:linear-gradient(180deg,#e8c96a,#b98f2e); box-shadow:inset 0 -6px 10px rgba(0,0,0,.25); }
  .sino.esq { left:6px; transform:rotate(-24deg); }
  .sino.dir { right:6px; transform:rotate(24deg); }
  .martelo { position:absolute; top:-52px; left:50%; transform:translateX(-50%);
    width:16px; height:16px; border-radius:50%; background:#d7dde2; }
  .mostrador { position:absolute; inset:0; border-radius:50%;
    background:radial-gradient(circle at 50% 42%, #fffdf4 0%, #f2e7c9 72%, #e2d3ac 100%);
    border:14px solid #8a3324; box-shadow:0 24px 44px rgba(0,0,0,.5), inset 0 0 0 3px #6d271b; }
  .numero { position:absolute; left:50%; top:50%; font-weight:700; color:#33302a; font-size:19px;
    transform-origin:0 0; }
  .ponteiro { position:absolute; left:50%; bottom:50%; transform-origin:50% 100%;
    border-radius:6px; background:#33302a; }
  .ponteiro.hora { width:9px; height:66px; margin-left:-4.5px; }
  .ponteiro.minuto { width:6px; height:96px; margin-left:-3px; background:#8a3324; }
  .eixo { position:absolute; left:50%; top:50%; width:18px; height:18px; margin:-9px;
    border-radius:50%; background:#8a3324; border:3px solid #33302a; }
  .pe { position:absolute; bottom:-26px; width:14px; height:34px; background:#6d271b; border-radius:6px; }
  .pe.esq { left:44px; transform:rotate(14deg); } .pe.dir { right:44px; transform:rotate(-14deg); }
  #hora-deitar { font-size:21px; margin:34px 0 2px; }
  #hora-deitar b { color:#e8b23a; font-size:27px; }
  .ciclos button { font:inherit; cursor:pointer; margin:4px; padding:7px 14px; border-radius:999px;
    border:2px solid #7fa8d9; background:transparent; color:#f2e7c9; }
  .ciclos button.ativo { background:#7fa8d9; color:#141f33; font-weight:700; }
  form { display:flex; gap:12px; justify-content:center; align-items:end; flex-wrap:wrap; margin-top:12px; }
  label { font-size:13px; color:#a9b8d4; display:flex; flex-direction:column; gap:3px; text-align:left; }
  input { font:inherit; font-size:16px; padding:6px 9px; border-radius:8px;
    border:2px solid #43598a; background:#141f33; color:#f2e7c9; }
  input[type=number] { width:82px; }
  button.acao { font:inherit; font-weight:700; cursor:pointer; border:none; border-radius:8px;
    padding:9px 18px; background:#e8b23a; color:#141f33; box-shadow:0 3px 0 #b98f2e; }
  .diario { flex:1 1 420px; max-width:560px; color:#33302a; border-radius:6px 14px 14px 6px;
    padding:22px 26px 26px 58px; transform:rotate(.5deg);
    background:
      linear-gradient(90deg, transparent 40px, rgba(217,138,138,.8) 40px, rgba(217,138,138,.8) 42px, transparent 42px),
      repeating-linear-gradient(180deg, #f7f2df 0 27px, #b9c9d6 27px 28px);
    box-shadow:0 24px 44px rgba(0,0,0,.5), inset 6px 0 12px rgba(0,0,0,.12); }
  .diario h2 { margin:14px 0 2px; font-size:21px; line-height:28px; color:#2c3f63; }
  .diario h2:first-child { margin-top:0; }
  .diario p { line-height:28px; margin:0; }
  .lapis { font-family:"Segoe Script","Bradley Hand","Comic Sans MS",cursive; color:#4a4238; }
  table { border-collapse:collapse; width:100%; font-size:14.5px; }
  th, td { text-align:left; padding:3px 7px 3px 0; line-height:21px; border-bottom:1px dotted #b3a888; }
  th { color:#2c3f63; font-variant:small-caps; letter-spacing:1px; }
  .check { display:block; line-height:28px; cursor:pointer; }
  .check input { accent-color:#2c3f63; width:17px; height:17px; vertical-align:-3px; }
  .diario input[type=time], .diario input[type=number] { background:rgba(255,255,255,.55);
    border:none; border-bottom:2px solid #8a7f68; color:#33302a; border-radius:4px 4px 0 0; }
  .diario label { color:#6b6455; }
  .carimbo { margin-top:18px; border:3px double #8a3324; color:#8a3324; border-radius:8px;
    padding:8px 13px; transform:rotate(-1deg); font-size:13.5px; line-height:20px;
    background:rgba(255,255,255,.35); }
  .criado-mudo { height:54px; margin-top:40px;
    background:linear-gradient(180deg,#a9743f,#7a4e26 55%,#5f3c1d);
    box-shadow:0 -4px 18px rgba(0,0,0,.45); }
  footer { text-align:center; color:#a9b8d4; font-size:14px; padding:14px 10px 22px; background:#5f3c1d; }
</style>
</head>
<body>
<main class="cena">
  <section class="lado-relogio">
    <h1>Sono</h1>
    <p class="slogan">O despertador marca a hora de deitar.<br>O diário guarda como foi a noite.</p>
    <div class="despertador" aria-hidden="true">
      <div class="sino esq"></div><div class="sino dir"></div><div class="martelo"></div>
      <div class="mostrador" id="mostrador">
        <div class="ponteiro hora" id="ponteiro-hora"></div>
        <div class="ponteiro minuto" id="ponteiro-minuto"></div>
        <div class="eixo"></div>
      </div>
      <div class="pe esq"></div><div class="pe dir"></div>
    </div>
    <p id="hora-deitar">Deite às <b>21:15</b> para 6 ciclos</p>
    <div class="ciclos" id="ciclos"></div>
    <form id="form-ciclos">
      <label>Acordar às <input type="time" id="f-acordar" value="06:30" required></label>
      <label>Latência (min) <input type="number" id="f-latencia" value="15" min="0" max="120"></label>
      <button class="acao" type="submit">Acertar</button>
    </form>
  </section>

  <section class="diario">
    <h2>Diário da noite — Rafael (fictício)</h2>
    <div id="tabela"><p>Buscando o diário local…</p></div>
    <p class="lapis" id="resumo"></p>

    <h2>Higiene de hoje à noite</h2>
    <div id="checklist">
      <label class="check"><input type="checkbox"> Tela desligada 1h antes</label>
      <label class="check"><input type="checkbox"> Cafeína só até o meio da tarde</label>
      <label class="check"><input type="checkbox"> Quarto escuro e fresco</label>
      <label class="check"><input type="checkbox"> Mesmo horário de deitar de ontem (±30 min)</label>
      <label class="check"><input type="checkbox"> Cochilo de hoje ≤ 30 min (ou nenhum)</label>
    </div>
    <p class="lapis" id="nota-check">0 de 5 — o despertador está de olho.</p>

    <h2>Noite rápida</h2>
    <form id="form-noite" style="justify-content:flex-start">
      <label>Deitou <input type="time" id="n-deitou" value="23:10" required></label>
      <label>Latência (min) <input type="number" id="n-latencia" value="20" min="0" max="300"></label>
      <label>Acordou <input type="time" id="n-acordou" value="06:40" required></label>
      <button class="acao" type="submit">Anotar</button>
    </form>
    <p class="lapis" id="resultado-noite" role="status"></p>

    <div class="carimbo">RESSALVA — organização de rotina, não diagnóstico. Ronco alto,
      pausas na respiração, sonolência diurna intensa ou insônia persistente
      pedem avaliação médica.</div>
  </section>
</main>
<div class="criado-mudo" aria-hidden="true"></div>
<footer>ARA 530 · roda só em 127.0.0.1:5300 · nenhum dado sai desta máquina</footer>
<script>
const fmt = (v,c=0) => v.toLocaleString("pt-BR",{minimumFractionDigits:c,maximumFractionDigits:c});
const dur = m => Math.floor(m/60) + "h" + String(Math.round(m%60)).padStart(2,"0");
// Números do mostrador
const mostrador = document.getElementById("mostrador");
for (let n = 1; n <= 12; n++) {
  const ang = n * 30 * Math.PI / 180, r = 102;
  const el = document.createElement("span");
  el.className = "numero"; el.textContent = n;
  el.style.transform = "translate(" + (Math.sin(ang)*r - 9) + "px," + (-Math.cos(ang)*r - 12) + "px)";
  mostrador.appendChild(el);
}
function marcarRelogio(hora) {
  const [h, m] = hora.split(":").map(Number);
  document.getElementById("ponteiro-hora").style.transform =
    "rotate(" + ((h % 12) * 30 + m * 0.5) + "deg)";
  document.getElementById("ponteiro-minuto").style.transform =
    "rotate(" + (m * 6) + "deg)";
}
async function buscarCiclos() {
  const acordar = document.getElementById("f-acordar").value || "06:30";
  const latencia = document.getElementById("f-latencia").value || "15";
  const r = await fetch("/api/ciclos?acordar=" + acordar + "&latencia=" + latencia);
  const d = await r.json();
  const caixa = document.getElementById("ciclos");
  caixa.innerHTML = "";
  d.opcoes.forEach((op, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = op.deitar + " · " + op.ciclos + " ciclos (" + dur(op.sonoMin) + ")";
    b.addEventListener("click", () => {
      caixa.querySelectorAll("button").forEach(x => x.classList.remove("ativo"));
      b.classList.add("ativo");
      marcarRelogio(op.deitar);
      document.getElementById("hora-deitar").innerHTML =
        "Deite às <b>" + op.deitar + "</b> para " + op.ciclos + " ciclos";
    });
    if (i === 0) b.classList.add("ativo");
    caixa.appendChild(b);
  });
  marcarRelogio(d.opcoes[0].deitar);
  document.getElementById("hora-deitar").innerHTML =
    "Deite às <b>" + d.opcoes[0].deitar + "</b> para " + d.opcoes[0].ciclos + " ciclos";
}
document.getElementById("form-ciclos").addEventListener("submit", ev => {
  ev.preventDefault(); buscarCiclos();
});
buscarCiclos();

fetch("/api/demo").then(r => r.json()).then(a => {
  let html = "<table><tr><th>Noite</th><th>Deitou</th><th>Acordou</th><th>Sono</th><th>Efic.</th><th>Nota</th></tr>";
  for (const n of a.porNoite) {
    html += "<tr><td>" + n.data.slice(8,10) + "/" + n.data.slice(5,7) + "</td><td>" + n.deitou +
      "</td><td>" + n.acordou + "</td><td>" + dur(n.sonoMin) + "</td><td>" +
      fmt(n.eficienciaPct,1) + "%</td><td>" + fmt(n.notaHigiene) + "</td></tr>";
  }
  document.getElementById("tabela").innerHTML = html + "</table>";
  document.getElementById("resumo").textContent =
    "média " + dur(a.sonoMedioMin) + " · dívida " + dur(a.dividaAcumuladaMin) +
    " · jetlag social " + a.jetlagSocialMin + " min · nota média " + fmt(a.notaHigieneMedia,1);
}).catch(() => { document.getElementById("tabela").textContent = "Diário local indisponível."; });

document.getElementById("checklist").addEventListener("change", () => {
  const feitos = document.querySelectorAll("#checklist input:checked").length;
  const frases = ["o despertador está de olho.","começou.","metade do caminho.",
    "boa rotina se formando.","quase lá.","noite exemplar — bons sonhos!"];
  document.getElementById("nota-check").textContent =
    feitos + " de 5 — " + frases[feitos];
});

document.getElementById("form-noite").addEventListener("submit", async ev => {
  ev.preventDefault();
  const diario = { pessoa:"web", metaMin:480, noites:[{
    data:"2026-01-01", deitou:document.getElementById("n-deitou").value,
    latenciaMin:Number(document.getElementById("n-latencia").value),
    acordou:document.getElementById("n-acordou").value,
    despertares:0, minutosAcordado:0, qualidade:4, cafeinaMg:0, telaMin:0, cochiloMin:0 }]};
  const saida = document.getElementById("resultado-noite");
  try {
    const r = await fetch("/api/analisar", { method:"POST",
      headers:{"content-type":"application/json"}, body: JSON.stringify(diario) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || "erro");
    const n = d.porNoite[0];
    saida.textContent = "sono " + dur(n.sonoMin) + " · eficiência " + fmt(n.eficienciaPct,1) +
      "% · dívida " + (n.dividaMin > 0 ? "+" + dur(n.dividaMin) : dur(-n.dividaMin) + " de crédito");
  } catch (e) { saida.textContent = "Não deu: " + e.message; }
});
</script>
</body>
</html>
`;
}
