const grants = [
  {
    id: "young-ai",
    name: "ทุนพัฒนานักวิจัยรุ่นใหม่ด้าน AI และข้อมูล",
    fields: ["ai", "health", "education"],
    budget: "300,000 บาท",
    deadline: "30 ก.ย. 2569",
    status: "เปิดรับ",
    summary: "สนับสนุนโครงการเริ่มต้นที่ใช้ AI, data analytics หรือระบบสารสนเทศเพื่อแก้ปัญหาในพื้นที่",
    requirements: [
      { type: "ok", label: "ผู้สมัคร", detail: "เปิดรับนักวิจัยรุ่นใหม่และอาจารย์รุ่นใหม่" },
      { type: "ok", label: "ผลงาน", detail: "ไม่บังคับมีผลงานตีพิมพ์ แต่ต้องมีแผนเผยแพร่ผลลัพธ์" },
      { type: "warn", label: "เอกสาร", detail: "ต้องแนบข้อเสนอโครงการ งบประมาณ และแผนจริยธรรมข้อมูล" },
    ],
    keywords: ["ai", "data", "สุขภาพ", "ภาษาไทย", "คลินิก", "วิเคราะห์", "ระบบ", "สารสนเทศ"],
    sources: ["ประกาศทุนวิจัย มข. 2569 หน้า 2", "คู่มือผู้สมัคร หน้า 5"],
  },
  {
    id: "community-health",
    name: "ทุนวิจัยเพื่อชุมชนและสุขภาวะ",
    fields: ["health", "iot", "ai"],
    budget: "250,000 บาท",
    deadline: "15 ต.ค. 2569",
    status: "เปิดรับ",
    summary: "เน้นงานที่มีพื้นที่ทดลองจริง มีหน่วยงานชุมชนร่วม และวัดผลกระทบเชิงสังคมได้",
    requirements: [
      { type: "ok", label: "พื้นที่ทดลอง", detail: "ควรมีหน่วยงานหรือชุมชนร่วมดำเนินงาน" },
      { type: "warn", label: "ตัวชี้วัด", detail: "ต้องระบุผลลัพธ์ต่อชุมชนอย่างชัดเจน" },
      { type: "ok", label: "งบประมาณ", detail: "ค่าเครื่องมือและค่าเดินทางลงพื้นที่เบิกได้ตามระเบียบ" },
    ],
    keywords: ["สุขภาพ", "ชุมชน", "คลินิก", "พื้นที่", "ผลกระทบ", "ผู้ป่วย", "บริการ"],
    sources: ["ระเบียบกองทุนวิจัย หน้า 8", "ประกาศทุนสุขภาวะ หน้า 3"],
  },
  {
    id: "innovation-seed",
    name: "ทุน Seed Innovation สำหรับต้นแบบ",
    fields: ["ai", "iot", "education"],
    budget: "180,000 บาท",
    deadline: "5 พ.ย. 2569",
    status: "เปิดรับ",
    summary: "เหมาะกับงานทำต้นแบบ software/hardware ที่มีแผนทดสอบกับผู้ใช้และต่อยอดนวัตกรรม",
    requirements: [
      { type: "ok", label: "ผลลัพธ์", detail: "ต้องมี prototype หรือ proof of concept ภายในรอบทุน" },
      { type: "warn", label: "การต่อยอด", detail: "ควรระบุผู้ใช้เป้าหมายและแผนใช้งานหลังโครงการ" },
      { type: "fail", label: "การจัดซื้อ", detail: "ไม่สนับสนุนครุภัณฑ์ถาวรเกินสัดส่วนที่กำหนด" },
    ],
    keywords: ["ต้นแบบ", "prototype", "software", "ระบบ", "innovation", "ผู้ใช้", "ทดสอบ"],
    sources: ["ประกาศ Seed Innovation หน้า 1", "เงื่อนไขงบประมาณ หน้า 6"],
  },
];

const ragAnswers = [
  {
    type: "eligibility",
    match: ["นักวิจัยรุ่นใหม่", "คุณสมบัติ", "ผู้สมัคร", "สมัครได้"],
  },
  {
    type: "budget",
    match: ["งบ", "งบประมาณ", "สูงสุด", "เงิน"],
  },
  {
    type: "documents",
    match: ["เอกสาร", "แนบ", "ไฟล์", "ข้อเสนอ"],
  },
  {
    type: "deadline",
    match: ["เดดไลน์", "ปิดรับ", "วันสุดท้าย"],
  },
];

let selectedGrant = grants[0];

const fieldInput = document.querySelector("#fieldInput");
const roleInput = document.querySelector("#roleInput");
const topicInput = document.querySelector("#topicInput");
const matchButton = document.querySelector("#matchButton");
const matchSummary = document.querySelector("#matchSummary");
const grantList = document.querySelector("#grantList");
const eligibilityResult = document.querySelector("#eligibilityResult");
const chatLog = document.querySelector("#chatLog");
const chatForm = document.querySelector("#chatForm");
const questionInput = document.querySelector("#questionInput");
const proposalInput = document.querySelector("#proposalInput");
const reviewButton = document.querySelector("#reviewButton");
const proposalReview = document.querySelector("#proposalReview");
const grantTable = document.querySelector("#grantTable");
const simulateUpload = document.querySelector("#simulateUpload");

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function scoreGrant(grant) {
  const topicTokens = tokenize(topicInput.value);
  const keywordHits = grant.keywords.filter((keyword) => topicTokens.some((token) => token.includes(keyword) || keyword.includes(token))).length;
  const fieldBoost = grant.fields.includes(fieldInput.value) ? 26 : 8;
  const roleBoost = roleInput.value === "new_researcher" || roleInput.value === "lecturer" ? 12 : 6;
  return Math.min(96, 42 + fieldBoost + roleBoost + keywordHits * 4);
}

function renderGrants() {
  const ranked = [...grants]
    .map((grant) => ({ ...grant, score: scoreGrant(grant) }))
    .sort((a, b) => b.score - a.score);

  if (!ranked.some((grant) => grant.id === selectedGrant.id)) {
    selectedGrant = ranked[0];
  }

  matchSummary.textContent = `พบ ${ranked.length} ทุน`;
  grantList.innerHTML = ranked
    .map(
      (grant) => `
        <article class="grant-card ${grant.id === selectedGrant.id ? "selected" : ""}" data-grant-id="${grant.id}">
          <div class="grant-title-row">
            <div>
              <h3>${grant.name}</h3>
              <p>${grant.summary}</p>
            </div>
            <span class="score">${grant.score}%</span>
          </div>
          <div class="tag-row">
            <span>${grant.budget}</span>
            <span>${grant.deadline}</span>
            <span>${grant.status}</span>
          </div>
        </article>
      `
    )
    .join("");

  document.querySelectorAll(".grant-card").forEach((card) => {
    card.addEventListener("click", () => {
      selectedGrant = grants.find((grant) => grant.id === card.dataset.grantId);
      renderGrants();
      renderEligibility();
      addAssistantMessage(`เลือกทุน "${selectedGrant.name}" แล้ว ตอนนี้คำตอบ RAG และตัวช่วยตรวจข้อเสนอจะอ้างอิงเงื่อนไขของทุนนี้เป็นหลัก`, selectedGrant.sources);
    });
  });
}

function renderEligibility() {
  eligibilityResult.innerHTML = selectedGrant.requirements
    .map(
      (item) => `
        <div class="check-item ${item.type}">
          <strong>${item.type === "ok" ? "✓" : item.type === "warn" ? "!" : "×"}</strong>
          <div>
            <span>${item.label}</span>
            <p>${item.detail}</p>
          </div>
        </div>
      `
    )
    .join("");
}

function addMessage(text, type, sources = []) {
  const message = document.createElement("div");
  message.className = `message ${type}`;
  message.innerHTML = `
    <p>${text}</p>
    ${
      sources.length
        ? `<div class="sources">${sources.map((source) => `<span class="source-chip">${source}</span>`).join("")}</div>`
        : ""
    }
  `;
  chatLog.appendChild(message);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function addAssistantMessage(text, sources = []) {
  addMessage(text, "assistant", sources);
}

function answerQuestion(question) {
  const normalized = question.toLowerCase();
  const found = ragAnswers.find((item) => item.match.some((word) => normalized.includes(word)));

  if (!found) {
    return {
      answer:
        "ไม่พบข้อมูลที่ยืนยันได้จากเอกสารตัวอย่างในเดโม่นี้ จึงไม่เดาคำตอบ ควรเพิ่มเอกสารระเบียบหรือประกาศทุนเข้าสู่ฐานข้อมูลก่อนตอบ",
      sources: ["No reliable retrieved chunk"],
    };
  }

  const dynamicAnswers = {
    eligibility: {
      answer: `ทุน "${selectedGrant.name}" มีเงื่อนไขสำคัญคือ ${selectedGrant.requirements
        .map((item) => item.detail)
        .join(" / ")} ระบบเช็คจากโปรไฟล์ผู้ใช้ร่วมกับ Structured KB และยังควรตรวจเอกสารรับรองสถานะตามประกาศจริงก่อนสมัคร`,
      sources: [...selectedGrant.sources, "Structured KB: eligibility.rules"],
    },
    budget: {
      answer: `งบประมาณสูงสุดของทุน "${selectedGrant.name}" คือ ${selectedGrant.budget} โดยรายการค่าใช้จ่ายต้องสอดคล้องกับหมวดงบที่ระบุในประกาศและเงื่อนไขของทุน`,
      sources: [...selectedGrant.sources, "Structured KB: max_budget"],
    },
    documents: {
      answer:
        "เอกสารหลักที่ควรเตรียมคือข้อเสนอโครงการ แผนงบประมาณ ประวัติผู้วิจัย และเอกสารจริยธรรมข้อมูลเมื่อเกี่ยวข้องกับข้อมูลบุคคล หากข้อมูลตัวอย่างไม่พบแบบฟอร์มเฉพาะ ระบบจะไม่เดาและจะแจ้งว่าไม่พบ",
      sources: [...selectedGrant.sources, "ระเบียบกองทุนวิจัย หน้า 11"],
    },
    deadline: {
      answer: `ทุน "${selectedGrant.name}" ปิดรับวันที่ ${selectedGrant.deadline} ควรเตรียมเอกสารก่อนวันปิดรับอย่างน้อย 7 วันเพื่อให้ตรวจรูปแบบและงบประมาณทัน`,
      sources: [...selectedGrant.sources, "Structured KB: deadline"],
    },
  };

  return dynamicAnswers[found.type];
}

function handleQuestion(question) {
  if (!question.trim()) return;
  addMessage(question, "user");
  const result = answerQuestion(question);
  window.setTimeout(() => addAssistantMessage(result.answer, result.sources), 220);
}

function renderProposalReview() {
  const text = proposalInput.value;
  const hasBudget = /งบ|budget|ค่าใช้จ่าย|บาท/i.test(text);
  const hasMethod = /วิธี|ทดลอง|ประเมิน|เก็บข้อมูล|วิเคราะห์/i.test(text);
  const hasEthics = /จริยธรรม|ข้อมูลส่วนบุคคล|privacy|consent|เวชระเบียน/i.test(text);
  const hasImpact = /ชุมชน|ผู้ใช้|คลินิก|ผลกระทบ|ประโยชน์/i.test(text);

  const items = [
    {
      title: "สรุปข้อเสนอ",
      body: "ข้อเสนอนี้เกี่ยวกับการใช้ AI วิเคราะห์และสรุปข้อมูลสุขภาพภาษาไทย เหมาะกับทุนที่เน้น AI/Data และงานที่มีประโยชน์ต่อบริการสุขภาพ",
    },
    {
      title: hasMethod ? "วิธีดำเนินงานชัดเจนระดับหนึ่ง" : "ควรเพิ่มวิธีดำเนินงาน",
      body: hasMethod
        ? "มีการกล่าวถึงการทดลองหรือการประเมินแล้ว ขั้นต่อไปควรระบุตัวชี้วัด เช่น accuracy, expert review หรือ user task success"
        : "ควรเพิ่ม pipeline การพัฒนา การทดสอบ และเกณฑ์ประเมินผลให้เห็นวัดผลได้",
    },
    {
      title: hasEthics ? "พบประเด็นจริยธรรมข้อมูล" : "ควรเพิ่มแผนจริยธรรมข้อมูล",
      body: hasEthics
        ? "เพราะเกี่ยวข้องกับข้อมูลสุขภาพ ควรระบุการไม่เปิดเผยตัวตน การขออนุญาตใช้ข้อมูล และขอบเขตการใช้งาน AI"
        : "ทุนที่เลือกต้องการแผนจริยธรรมข้อมูลเมื่อใช้ข้อมูลบุคคลหรือข้อมูลสุขภาพ",
    },
    {
      title: hasBudget ? "มีรายละเอียดงบประมาณ" : "ยังไม่พบงบประมาณ",
      body: hasBudget
        ? "ควรแยกหมวดค่าใช้จ่ายให้ตรงประกาศทุนและไม่เกินวงเงินสูงสุด"
        : `ควรเพิ่มงบประมาณแบบย่อ และตรวจว่าไม่เกิน ${selectedGrant.budget}`,
    },
    {
      title: hasImpact ? "มีสัญญาณของผลกระทบต่อผู้ใช้" : "ควรระบุผลลัพธ์ต่อผู้ใช้",
      body: hasImpact
        ? "ควรเพิ่มวิธีวัดผลกระทบ เช่น ลดเวลาสรุปข้อมูล หรือความพึงพอใจของคลินิก"
        : "ควรระบุว่าผลงานช่วยใคร วัดอย่างไร และจะนำไปใช้ต่อหลังจบโครงการอย่างไร",
    },
  ];

  proposalReview.innerHTML = items
    .map(
      (item) => `
        <div class="review-card">
          <strong>${item.title}</strong>
          <p>${item.body}</p>
        </div>
      `
    )
    .join("");
}

function renderTable(uploaded = false) {
  grantTable.innerHTML = grants
    .map(
      (grant) => `
        <tr>
          <td>${grant.name}</td>
          <td>${grant.fields.join(", ")}</td>
          <td>${grant.budget}</td>
          <td>${grant.deadline}</td>
          <td>${uploaded && grant.id === "innovation-seed" ? "อัปเดตเมื่อครู่" : grant.status}</td>
        </tr>
      `
    )
    .join("");
}

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active-view"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.view}View`).classList.add("active-view");
  });
});

matchButton.addEventListener("click", () => {
  renderGrants();
  renderEligibility();
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  handleQuestion(questionInput.value);
  questionInput.value = "";
});

document.querySelectorAll(".quick-questions button").forEach((button) => {
  button.addEventListener("click", () => handleQuestion(button.dataset.question));
});

reviewButton.addEventListener("click", renderProposalReview);

simulateUpload.addEventListener("click", () => {
  renderTable(true);
  simulateUpload.textContent = "อัปเดตแล้ว";
});

renderGrants();
renderEligibility();
renderProposalReview();
renderTable();
addAssistantMessage(
  `สวัสดีครับ ตอนนี้เลือกทุน "${selectedGrant.name}" เป็นตัวอย่าง ลองถามเรื่องคุณสมบัติ งบประมาณ เดดไลน์ หรือเอกสารแนบได้เลย`,
  selectedGrant.sources
);
