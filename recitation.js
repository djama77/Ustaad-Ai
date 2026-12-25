import { createTilawa } from "@tilawa/core/web";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
$("surah").value = params.get("s") || "1";
$("from").value = params.get("from") || "1";
$("to").value = params.get("to") || String(Math.min(10, Number($("from").value) + 9));

let engine = null;
let session = null;
let microphone = null;
let loading = false;
let mistakes = new Map();
let eventCount = 0;

function say(message) { $("status").textContent = message; }
function passageArgs() {
  const surah = Number($("surah").value);
  const fromAyah = Number($("from").value);
  const toAyah = Number($("to").value);
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 ||
      !Number.isInteger(fromAyah) || fromAyah < 1 ||
      !Number.isInteger(toAyah) || toAyah < fromAyah || toAyah - fromAyah > 29) {
    throw new Error("Vérifiez la sourate et la plage (1 à 30 versets maximum).");
  }
  return { surah, fromAyah, toAyah };
}
async function showReference() {
  const { surah, fromAyah, toAyah } = passageArgs();
  $("passage").textContent = "Chargement du texte de référence…";
  const response = await fetch("https://api.alquran.cloud/v1/surah/" + surah);
  if (!response.ok) throw new Error("Le texte de référence est temporairement indisponible.");
  const json = await response.json();
  const ayahs = json?.data?.ayahs;
  if (!Array.isArray(ayahs) || toAyah > ayahs.length) throw new Error("Cette plage dépasse le nombre de versets de la sourate.");
  $("passage").innerHTML = ayahs.slice(fromAyah - 1, toAyah).map((a, i) =>
    '<div class="verse"><span class="small muted">Verset ' + (fromAyah + i) + '</span><div class="arabic" lang="ar" dir="rtl"></div></div>'
  ).join("");
  [...$("passage").querySelectorAll(".arabic")].forEach((el, i) => { el.textContent = ayahs[fromAyah - 1 + i].text; });
}
function addMistake(event) {
  const id = event.id || [event.errorClass, event.location?.surah, event.location?.ayah, event.location?.word, event.timeMs].join("-");
  if (event.state === "resolved") { mistakes.delete(id); renderMistakes(); return; }
  if (event.state === "uncertain") return;
  mistakes.set(id, event);
  renderMistakes();
}
function renderMistakes() {
  if (!mistakes.size) {
    $("results").innerHTML = '<p class="good">Aucune erreur confirmée pour le moment. Continuez tranquillement.</p>';
    return;
  }
  $("results").innerHTML = "";
  for (const item of mistakes.values()) {
    const loc = item.location || {};
    const state = item.state === "confirmed" ? "Signalement confirmé par le moteur" : "Point à revérifier";
    const card = document.createElement("div");
    card.className = "mistake";
    const title = document.createElement("strong");
    title.textContent = state;
    const detail = document.createElement("p");
    detail.className = "small";
    detail.textContent = "Type : " + (item.errorClass || "à préciser") +
      " · Sourate " + (loc.surah || "?") + ", verset " + (loc.ayah || "?") +
      ", mot " + (loc.word || "?");
    const phonemes = document.createElement("p");
    phonemes.className = "small muted";
    phonemes.textContent = "Attendu : " + (item.expected || "—") + " · Entendu : " + (item.observed || "—");
    card.append(title, detail, phonemes);
    $("results").append(card);
  }
}
async function loadEngine() {
  if (engine || loading) return;
  loading = true;
  $("loadBtn").disabled = true;
  say("Chargement du moteur et des modèles locaux…");
  try {
    engine = await createTilawa({
      telemetry: false,
      onProgress: (p) => {
        const fraction = Math.max(0, Math.min(1, Number(p?.fraction) || 0));
        $("loadBar").style.width = (fraction * 100).toFixed(0) + "%";
        $("loadText").textContent = "Téléchargement du moteur : " + Math.round(fraction * 100) + "%";
      }
    });
    $("loadBar").style.width = "100%";
    $("loadText").textContent = "Moteur chargé. Prêt à réciter.";
    $("startBtn").disabled = false;
    say("Moteur prêt. Vérifiez votre passage et commencez quand vous êtes prêt.");
  } catch (error) {
    engine = null;
    $("loadBtn").disabled = false;
    say("Chargement impossible : " + (error?.message || error) + ". Vérifiez la connexion puis réessayez.");
  } finally { loading = false; }
}
async function startRecitation() {
  if (!engine || microphone) return;
  try {
    const passage = passageArgs();
    await showReference();
    mistakes.clear();
    eventCount = 0;
    renderMistakes();
    $("position").textContent = "En attente de la première parole…";
    session = engine.startMemorization(passage, {
      confirm: { after: "next-word" },
      pronunciation: true
    });
    session.subscribe((event) => {
      eventCount++;
      if (event.type === "position" && event.observed?.[0]) {
        const word = event.observed[0].word;
        $("position").textContent = "Sourate " + word.surah + " · verset " + word.ayah +
          " · mot " + word.word + " · suivi : " + event.state;
      }
      if (event.type === "checker") addMistake(event);
      if (event.type === "capabilities") {
        $("loadText").textContent = "Moteur " + (event.modelVersion || "Tilawa") +
          " · modèle " + (event.tier || "local") + " · audio traité sur l'appareil";
      }
    });
    microphone = await engine.listen(session);
    $("startBtn").disabled = true;
    $("stopBtn").disabled = false;
    $("loadBtn").disabled = true;
    say("Micro ouvert. Récitez naturellement le passage affiché. Appuyez sur Terminer à la fin.");
  } catch (error) {
    if (session) { try { await session.end(); } catch {} session = null; }
    microphone = null;
    say("Impossible de démarrer : " + (error?.message || error) + ". Vérifiez l'autorisation du microphone et le HTTPS.");
  }
}
async function stopRecitation() {
  if (!microphone && !session) return;
  $("stopBtn").disabled = true;
  say("Fin de l'analyse…");
  try {
    if (microphone) await microphone.stop();
    else if (session) await session.end();
    const finalMistakes = session?.mistakes?.() || [];
    for (const item of finalMistakes) {
      const id = item.id || [item.errorClass, item.location?.ayah, item.location?.word].join("-");
      if (item.state !== "resolved" && item.state !== "uncertain") mistakes.set(id, item);
    }
    renderMistakes();
    $("position").textContent = "Séance terminée · " + eventCount + " événements analysés.";
    say("Séance terminée. Relisez les points signalés et demandez confirmation à votre enseignant si nécessaire.");
  } catch (error) {
    say("La séance s'est arrêtée avec un avertissement : " + (error?.message || error));
  } finally {
    microphone = null;
    session = null;
    $("startBtn").disabled = !engine;
    $("stopBtn").disabled = true;
  }
}
$("loadBtn").addEventListener("click", loadEngine);
$("startBtn").addEventListener("click", startRecitation);
$("stopBtn").addEventListener("click", stopRecitation);
for (const id of ["surah", "from", "to"]) $(id).addEventListener("change", () => {
  showReference().catch(error => say(error.message));
});
showReference().catch(error => say(error.message));
window.addEventListener("pagehide", () => {
  if (microphone) microphone.stop().catch(() => {});
  if (engine) engine.dispose().catch(() => {});
});
