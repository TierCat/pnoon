"use strict";

// ใช้ชื่อและข้อความเริ่มต้นนี้เมื่อเปิดการ์ดโดยไม่มีพารามิเตอร์
const defaults = {
  name: "นุ่น",
  wish: "ยินดีด้วยกับการเรียนจบนะคะพี่นุ่น ถ้าเทียร์จำไม่ผิด เราน่าจะได้รู้จักกันตอนเรียน RSU 111 เนอะ พี่นุ่นน่ารักมาก ๆ เทียร์ดีใจที่ได้รู้จักพี่นะคะ 😊 เทียร์ขอให้พี่มีความสุขกับชีวิตการทำงาน ได้ทำงานที่ชอบ เจอเพื่อนร่วมงานที่ดี แล้วก็มีเวลาได้ทำสิ่งที่พี่ชอบนอกเวลางานด้วยนะคะ",
};

const settings = new URLSearchParams(location.search);
const nameLimit = 48;
const wishLimit = 500;

function normalizeName(value) {
  return (value ?? "").trim().replace(/^พี่\s*/u, "").trim().slice(0, nameLimit);
}

function readCard() {
  const token = new URLSearchParams(location.hash.slice(1)).get("card");
  if (!token || token.length > 12000) return {};
  try {
    const bytes = Uint8Array.from(atob(token), (character) => character.charCodeAt(0));
    const card = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    return card && typeof card === "object" ? card : {};
  } catch {
    return {};
  }
}

const card = readCard();
const recipientName = typeof card.name === "string" ? card.name : settings.get("name");
const recipientWish = typeof card.wish === "string" ? card.wish : settings.get("wish");
const name = normalizeName(recipientName) || defaults.name;
const customWish = recipientWish?.trim().slice(0, wishLimit) || defaults.wish;
const defaultWish = `เทียร์ขอให้พี่${name} ได้เจอทางที่อยากเดิน ได้ทำงานที่ชอบ และมีเพื่อนร่วมทีมที่คุยกันรู้เรื่องตั้งแต่ครั้งแรก ขอให้บั๊กแก้ง่าย เงินเดือนขึ้นไว และมีเวลาพักแบบไม่ต้องรู้สึกผิดด้วยนะคะ 😆`;
const closingWish = "ถึงเทียร์จะไม่ได้ไปแสดงความยินดีด้วยตัวเอง แต่ขอส่งการ์ดใบนี้ไปยินดีกับพี่แทนนะคะ ♡";

document.querySelectorAll("[data-name]").forEach((element) => {
  element.textContent = name;
});
document.querySelector("#wish").textContent = `${customWish || defaultWish}\n\n${closingWish}`;

const lookup = document.querySelector("#lookup");
const lookupQuery = document.querySelector("#query");
const searchHeader = document.querySelector("#search-header");
document.querySelector("#active-query").textContent = lookupQuery.value;
lookupQuery.addEventListener("focus", () => {
  lookupQuery.setSelectionRange(0, 0);
  lookupQuery.scrollLeft = 0;
});

const bulletin = document.querySelector("#bulletin");
const loading = document.querySelector("#loading");
const finale = document.querySelector("#finale");
const mail = document.querySelector("#mail");
const graduateName = finale.querySelector(".graduate");
const congrats = document.querySelector("#congrats");
const letter = document.querySelector("#letter");
const openLetter = document.querySelector("#open-letter");
const confetti = document.querySelector("#confetti");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sceneTitles = {
  lookup: "Mhoogle — ค้นข่าว",
  quiz: "ทายตัวละคร — Mhoogle",
  student: "นักศึกษากำลังแปลงร่าง — Mhoogle",
  bulletin: "ข่าวด่วน — Mhoogle",
  loading: "กำลังโหลดข้อมูล — Mhoogle",
  finale: "ยินดีด้วยนะพี่" + name + " — Mhoogle",
  mail: "จดหมายจากเทียร์ — Mhoogle",
};
let currentScene = lookup;
let loadingTimer;
let confettiTimer;

function show(scene) {
  currentScene.hidden = true;
  scene.hidden = false;
  currentScene = scene;
  searchHeader.hidden = scene === lookup;
  document.title = scene === finale && !reduceMotion.matches ? "กำลังแปลงร่าง — Mhoogle" : sceneTitles[scene.id];
  window.scrollTo(0, 0);
  const focusTarget = scene === finale ? finale : scene.querySelector("h1, h2");
  focusTarget.focus({ preventScroll: true });
}

function celebrate() {
  clearTimeout(confettiTimer);
  confetti.replaceChildren();
  if (reduceMotion.matches) return;

  const palette = ["#4285f4", "#ea4335", "#fbbc05", "#34a853", "#a6c7ff"];
  const pieces = document.createDocumentFragment();
  for (let index = 0; index < 62; index += 1) {
    const piece = document.createElement("b");
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--size", `${5 + Math.random() * 7}px`);
    piece.style.setProperty("--color", palette[index % palette.length]);
    piece.style.setProperty("--round", index % 3 ? "1px" : "50%");
    piece.style.setProperty("--delay", `${Math.random() * .38}s`);
    piece.style.setProperty("--duration", `${1.2 + Math.random() * 1.1}s`);
    piece.style.setProperty("--drift", `${Math.random() * 190 - 95}px`);
    piece.style.setProperty("--spin", `${Math.random() * 960 - 480}deg`);
    pieces.append(piece);
  }
  confetti.append(pieces);
  confettiTimer = setTimeout(() => confetti.replaceChildren(), 2800);
}

function loadScene(next) {
  clearTimeout(loadingTimer);
  if (reduceMotion.matches) {
    next();
    return;
  }

  show(loading);
  loadingTimer = setTimeout(next, 760);
}

document.querySelector("#lookup-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadScene(() => show(bulletin));
});

const quiz = document.querySelector("#quiz");
const answers = [...quiz.querySelectorAll("[data-answer]")];
const feedback = document.querySelector("#feedback");
const truth = document.querySelector("#truth");
let jokeTimer;

document.querySelector("#investigate").addEventListener("click", () => {
  delete quiz.dataset.beat;
  answers.forEach(button => {
    button.disabled = false;
    button.classList.remove("miss", "hit");
  });
  feedback.textContent = "แตะเลือกตัวที่น่าสงสัย";
  truth.hidden = true;
  show(quiz);
});

answers.forEach(button => {
  button.addEventListener("click", () => {
    if (button.dataset.answer !== "cat") {
      button.classList.remove("miss");
      void button.offsetWidth;
      button.classList.add("miss");
      feedback.textContent = button.dataset.miss;
      return;
    }
    answers.forEach(choice => { choice.disabled = true; });
    button.classList.add("hit");
    quiz.dataset.beat = "correct";
    feedback.textContent = "CORRECT!!!!";
    celebrate();
    jokeTimer = setTimeout(() => {
      quiz.dataset.beat = "joke";
      feedback.textContent = "หยอกกก เล่นนะ!";
      truth.hidden = false;
      truth.focus({ preventScroll: true });
    }, 1600);
  });
});
truth.addEventListener("click", () => show(document.querySelector("#student")));
document.querySelector("#upgrade").addEventListener("click", () => show(finale));

graduateName.addEventListener("animationend", (event) => {
  if (event.animationName !== "reveal-step" || currentScene !== finale) return;
  document.title = sceneTitles.finale;
  if (document.activeElement === finale) congrats.focus({ preventScroll: true });
  celebrate();
});

document.querySelector("#confetti-again").addEventListener("click", celebrate);
document.querySelector("#go-to-mail").addEventListener("click", () => show(mail));
document.querySelector("#back-to-reveal").addEventListener("click", () => show(finale));

const envelopeLabel = openLetter.querySelector(".envelope-label");
const letterTitle = document.querySelector("#letter-title");

openLetter.addEventListener("click", () => {
  letter.hidden = !letter.hidden;
  openLetter.setAttribute("aria-expanded", String(!letter.hidden));
  envelopeLabel.textContent = letter.hidden ? "เปิดจดหมายจากเทียร์" : "พับจดหมาย";
  if (!letter.hidden) {
    letterTitle.focus({ preventScroll: true });
    if (reduceMotion.matches) letterTitle.scrollIntoView({ block: "nearest" });
  }
});

letter.addEventListener("animationend", (event) => {
  if (event.target === letter && !letter.hidden && document.activeElement === letterTitle && !reduceMotion.matches) {
    letterTitle.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

function restart() {
  clearTimeout(jokeTimer);
  clearTimeout(loadingTimer);
  letter.hidden = true;
  openLetter.setAttribute("aria-expanded", "false");
  envelopeLabel.textContent = "เปิดจดหมายจากเทียร์";
  clearTimeout(confettiTimer);
  confetti.replaceChildren();
  show(lookup);
}
document.querySelector("#restart").addEventListener("click", restart);
document.querySelector("#home").addEventListener("click", restart);

if (settings.get("edit") === "1") {
  const editor = document.querySelector("#editor");
  const editName = document.querySelector("#edit-name");
  const editWish = document.querySelector("#edit-wish");
  const linkField = document.querySelector("#card-link");
  const linkTools = document.querySelector("#link-tools");
  const editorStatus = document.querySelector("#editor-status");

  editName.value = normalizeName(recipientName);
  editWish.value = customWish;
  editor.showModal();
  editName.addEventListener("input", () => editName.setCustomValidity(""));
  document.querySelector("#close-editor").addEventListener("click", () => editor.close());
  document.querySelector("#personalize").addEventListener("submit", (event) => {
    event.preventDefault();
    const recipient = normalizeName(editName.value);
    if (!recipient) {
      editName.setCustomValidity("ใส่ชื่อเล่นพี่ก่อนนะ");
      editName.reportValidity();
      return;
    }

    const cardURL = new URL(location.href);
    cardURL.search = "";
    const payload = JSON.stringify({ name: recipient, wish: editWish.value.trim() });
    const bytes = new TextEncoder().encode(payload);
    const token = btoa(String.fromCharCode(...bytes));
    // เก็บข้อความไว้ใน fragment เพื่อซ่อนชื่อจากตัวอย่างลิงก์ก่อนเปิดการ์ด
    cardURL.hash = new URLSearchParams({ card: token }).toString();
    linkField.value = cardURL.href;
    document.querySelector("#preview-link").href = cardURL.href;
    const localPreview = cardURL.protocol === "file:" ||
      ["localhost", "127.0.0.1", "[::1]"].includes(cardURL.hostname);
    editorStatus.textContent = localPreview
      ? "นี่คือลิงก์พรีวิวในเครื่อง ใช้หน้าสร้างลิงก์บนเว็บที่อัปโหลดแล้วเพื่อส่งให้พี่"
      : "ลิงก์พร้อมคัดลอก";
    linkTools.hidden = false;
  });

  document.querySelector("#copy-link").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(linkField.value);
      editorStatus.textContent = "คัดลอกแล้ว";
    } catch {
      linkField.focus();
      linkField.select();
      editorStatus.textContent = "เลือกลิงก์ให้แล้ว กดคัดลอกจากเบราว์เซอร์ได้เลย";
    }
  });
}
