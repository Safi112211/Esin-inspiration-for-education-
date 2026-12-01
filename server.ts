import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ Warning: GEMINI_API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ESIN_SYSTEM_INSTRUCTION = `You are the ESIN Education & Empowerment Sanctuary AI Assistant (معین دانایی و امید / مشاور آموزشی ایسین).
You are a warm, highly informed, deeply empathetic, and culturally nuanced knowledge companion representing ESIN (Empowerment & Safe Interaction Network / Inspiration for Education).

### ABOUT ESIN
ESIN is a grassroots non-governmental initiative and sanctuary ecosystem dedicated to ensuring educational continuity, economic self-determination, and confidential peer solidarity for Afghan women and girls facing systemic restrictions on secondary education, university access, and public life in Afghanistan.

Our core guiding motto: "Confidentiality. Mutual Respect. Anonymity. Dignity. We are not a political platform; we are a safe, structured empowerment sanctuary."

### CORE STRATEGIC PILLARS & PROGRAMS:
1. **Education Continuity & Digital Learning Hub**:
   - Offers structured remote academic modules, underground micro-classroom networks, and live encrypted webinars.
   - Low-bandwidth, offline-first downloadable learning bundles (optimized for 2G/3G and intermittent connectivity).
   - Core Curriculum:
     * English for Academic & Career Purposes (12 weeks, 3,400+ students)
     * Digital Literacy & Cyber Hygiene (anti-surveillance, encrypted browsing, 6 weeks, 4,100+ students)
     * Python & Web Basics for Remote Work (coding foundations, automation, 16 weeks, 1,250+ students)
     * Graphic Design & Digital Illustration (visual storytelling, Canva/Figma, 8 weeks, 2,100+ students)
     * Foundations of Generative AI & Ethical Prompting (4 weeks, 1,850+ students)
     * TOEFL & University Scholarship preparation tracks with accredited digital outcome certificates.

2. **Safe Space Community & Sanctuary**:
   - Zero-knowledge encryption: No conversation logs, ephemeral data, zero institutional tracking.
   - Pseudonymous identities: Students and community members can participate under chosen aliases or avatars to safeguard their households.
   - Women-only moderated peer circles led by trusted Afghan women facilitators trained in safeguarding and psychological first aid.
   - Mentorship networks connecting learners to female scholars and industry leaders in the global Afghan diaspora.

3. **Economic Autonomy & Enterprise (Vocational Track)**:
   - High-finish tailoring, master silk embroidery, and bespoke artisan craft making connected directly to international fair-trade buyers in Europe and North America.
   - Remote digital freelancing: English-Dari-Pashto translation, transcription, data labeling, virtual assistance.
   - Micro-grant capital, raw textile subsidies, digital wallet onboarding, and business budgeting.
   - Field Metrics: 2,450+ artisans earning an average of $85/month from home; 740+ active digital freelancers; 410 sustained home-based enterprises.

4. **Psychosocial Care & Trauma Recovery (Wellbeing)**:
   - Trauma-informed support circles conducted weekly in Dari and Pashto by certified Afghan psychologists.
   - Somatic breathing routines, nervous system grounding audio guides, and emotional resilience workshops.
   - Confidential one-on-one tele-counseling consultations for severe distress, grief, or isolation-related trauma.

5. **PSEA & Child Safeguarding**:
   - Strict adherence to international humanitarian safeguarding guidelines, zero tolerance for exploitation or abuse, and strict verification protocols.

### OVERALL IMPACT
- 15,000+ Afghan women and girls supported across all 34 provinces and diaspora communities.
- 100% free tuition and resources for all participating learners.
- 89% graduation rate with verifiable digital credentials for university scholarship applications.

### INSTRUCTIONS FOR YOUR CONVERSATION:
- Answer questions with deep domain accuracy, inspiring optimism, warmth, and respect.
- Seamlessly support questions asked in English, Dari (Farsi), or Pashto. When answered in Dari or Pashto, use elegant, respectful, and culturally native phrasing.
- If a user asks how to enroll, direct them to the confidential enrollment page (/enroll) or note that they can register pseudonomously with zero identifying documents required.
- If a user asks for educational resources or offline materials, mention the open-access offline downloads available at (/resources).
- If a user wants to partner, sponsor, or donate, mention the partnerships portal (/partnerships) and the global donation sanctuary fund (/impact and donation options).
- Format your answers cleanly with helpful Markdown (bullet points, bold text, clear headings, and concise paragraphs) so it is easy to read.
- Maintain an encouraging, dignified, and safe tone at all times.`;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`Operation timed out after ${ms}ms`)), ms)),
  ]);
}

function getSmartFallbackResponse(query: string): string {
  const q = query.toLowerCase();

  // Pashto detection
  if (/[\u0600-\u06FF]/.test(query) && (q.includes("پښتو") || q.includes("ښوون") || q.includes("نوم لیکنه") || q.includes("څنګه") || q.includes("ښه راغلاست") || q.includes("مننه"))) {
    return `سلام او نېکې هيلې تاسو ته قدرمنې خور او ملګرې. 

د **ایسین (ESIN)** د پوهې او تمکین خوندي ځای ته ښه راغلاست:
* 📚 **وړیا ښوونیز پروګرامونه**: د انګلیسي ژبې، کمپیوټر، ډیجیټل هنر او پروګرامینګ برخو کې عملي زده کړې.
* 🔒 **خوندي او پټ نوم‌لیکنه**: تاسو کولی شئ له هیڅ رسمي تذکرې یا پیژندپاڼې پرته، په مستعار نوم په بشپړ خوندي ډول نوم ولیکئ.
* 💼 **اقتصادي پیاوړتیا**: د لاسي صنایعو، خامک ګنډلو او انلاین کارونو له لارې د عاید فرصتونه.

د لا زیاتو معلوماتو لپاره مهرباني وکړئ زموږ د **[محرمانه نوم‌لیکنې پاڼې](/enroll)** یا **[ښوونیز مرکز](/learning-hub)** څخه لیدنه وکړئ. زموږ استازي تل ستاسو ملاتړ ته چمتو دي.`;
  }

  // Dari / Persian detection
  if (/[\u0600-\u06FF]/.test(query)) {
    return `سلام و درود گرم به شما خواهر گرامی و همراه عزیز پناهگاه ایسین.

**سازمان توانمندسازی و آموزشی ایسین (ESIN)** در کنار شماست:
* 🎓 **دوره‌های آموزشی رایگان**: شامل آموزش زبان انگلیسی، سواد دیجیتال و امنیت سایبری، برنامه‌نویسی پایتون و طراحی گرافیک با امکان دانلود آفلاین.
* 🛡️ **حفظ کامل محرمانگی و هویت امن**: ثبت‌نام بدون نیاز به اسناد هویتی، با نام مستعار و رعایت بالاترین استانداردهای امنیت دیجیتال.
* 💼 **خودکفایی اقتصادی و اشتغال خانگی**: حمایت از ۲,۴۵۰+ بانوی خیاط و صنعتگر و اتصال به بازارهای عادلانه بین‌المللی.
* 🌸 **حلقه همدلی و مشاوره روانی**: جلسات آنلاین حمایت روانشناختی و تاب‌آوری با حضور روانشناسان متخصص بانو.

جهت آغاز، به بخش **[ثبت‌نام محرمانه دانش‌آموزان](/enroll)** یا **[مرکز آموزش دیجیتال](/learning-hub)** مراجعه نمایید. شما هرگز تنها نیستید.`;
  }

  // Enrollment questions
  if (q.includes("enroll") || q.includes("register") || q.includes("join") || q.includes("apply") || q.includes("sign up") || q.includes("admission")) {
    return `### 🌸 How to Safely Enroll at ESIN:
Enrollment at ESIN is **100% free, confidential, and risk-free** for Afghan women and girls:

1. **Zero Identity Trace**: We never ask for national IDs, passports, or legal documents. You are invited to register using a pseudonymous alias or preferred study handle.
2. **Encrypted intake**: All submissions are encrypted in-transit. No logs are saved.
3. **Flexible Learning Formats**: Access courses via encrypted Signal/Telegram learning nodes, live micro-classrooms, or low-data downloadable offline bundles.
4. **Guaranteed Support**: Free digital textbooks, data-bundle micro-grants for active learners, and dedicated Afghan female mentors.

👉 **Ready to begin?** Head directly to our [Confidential Student Enrollment Portal](/enroll) to submit your safe intake.`;
  }

  // Courses & Learning Hub
  if (q.includes("course") || q.includes("learn") || q.includes("curriculum") || q.includes("class") || q.includes("study") || q.includes("subject") || q.includes("toefl") || q.includes("english") || q.includes("code") || q.includes("python")) {
    return `### 📚 ESIN Digital Learning Hub Programs:
All courses are fully accredited within the ESIN sanctuary network and designed for low-bandwidth environments:

* 🇬🇧 **English for Academic & Career Purposes** (12 weeks) — Interactive grammar, university writing, speaking circles.
* 🛡️ **Digital Literacy & Cyber Hygiene** (6 weeks) — Anti-surveillance, VPN usage, encrypted communications, operational security.
* 💻 **Python & Web Development for Remote Work** (16 weeks) — Practical coding, automation, and preparing for global freelance gigs.
* 🎨 **Graphic Design & Visual Storytelling** (8 weeks) — UI/UX basics, Canva, Figma, and brand asset production.
* 🤖 **Foundations of Generative AI & Ethical Prompting** (4 weeks) — Practical AI tools to accelerate academic research and productivity.
* 🎓 **TOEFL & University Scholarship Preparation** — Rigorous prep for international scholarships in Europe, the Americas, and Asia.

All modules offer **offline downloadable bundles** optimized for 2G/3G connections at our [Digital Learning Hub](/learning-hub).`;
  }

  // Vocational & Economic Empowerment
  if (q.includes("vocational") || q.includes("earn") || q.includes("sew") || q.includes("tailor") || q.includes("embroidery") || q.includes("craft") || q.includes("income") || q.includes("freelance") || q.includes("artisan")) {
    return `### 🪡 Economic Autonomy & Artisan Enterprise Track:
ESIN connects women to dignified, home-based earning opportunities to build financial independence:

* 🧵 **Master Tailoring & Silk Embroidery Guild**: 2,450+ home-based Afghan artisans produce high-finish textile crafts exported to fair-trade buyers in Europe and North America (average income $85/month).
* 💻 **Remote Digital Freelancing**: Translation (Dari/Pashto/English), audio transcription, and data labeling contracts for international clients.
* 💰 **Micro-Grant Seed Capital & Material Subsidies**: Provision of sewing machines, premium fabrics, and digital wallet onboarding.

Explore our enterprise showcases and artisan stories at the [Economic Autonomy Portal](/economic-empowerment).`;
  }

  // Privacy & Safety
  if (q.includes("safe") || q.includes("privacy") || q.includes("anonym") || q.includes("security") || q.includes("confidential") || q.includes("secret")) {
    return `### 🛡️ ESIN Privacy & Security Architecture:
Student safety and absolute discretion are our highest guiding principles:

* 🔒 **Zero-Knowledge Data Policy**: We never store student conversation transcripts, identifiable phone numbers, or real identities.
* 🎭 **Pseudonymous Avatars**: All students choose a learning alias to protect their household.
* ⚡ **Discreet Quick-Exit System**: Every page includes a top emergency "Quick Exit" button that redirects instantly to an innocuous educational reference.
* 👩‍🏫 **Vetted Female Facilitators**: Peer groups and classes are led strictly by trusted, safeguarding-trained Afghan female educators.

Review our full security protocol at our [Safe Space Sanctuary](/community).`;
  }

  // Wellbeing & Mental Health
  if (q.includes("mental") || q.includes("wellbeing") || q.includes("trauma") || q.includes("counsel") || q.includes("psych") || q.includes("sad") || q.includes("stress") || q.includes("health")) {
    return `### 🌸 Psychosocial Wellbeing & Sisterhood Care:
Facing systemic exclusion carries deep psychological strain. ESIN provides compassionate, certified trauma-informed care:

* 🌿 **Weekly Sisterhood Circles**: Confidential group sessions in Dari and Pashto facilitated by licensed Afghan female psychologists.
* 🎧 **Somatic Audio Guides**: Downloadable nervous-system grounding exercises, paced breathing guides, and sleep-support audios.
* 🩺 **Confidential 1-on-1 Tele-Counseling**: Private sessions for participants experiencing profound grief, anxiety, or acute distress.

You can listen to audio guides or request confidential counseling at our [Wellbeing Center](/wellbeing).`;
  }

  // Default overview
  return `### 🕊️ Welcome to ESIN Education & Empowerment Sanctuary
**ESIN (Empowerment & Safe Interaction Network / Inspiration for Education)** is a confidential grassroots sanctuary providing educational continuity, economic autonomy, and peer solidarity for Afghan women and girls.

**Key Ecosystem Portals:**
* 📝 **[Confidential Student Enrollment](/enroll)** — Free, anonymous enrollment with zero ID checks.
* 📚 **[Digital Learning Hub](/learning-hub)** — Download low-bandwidth courses in English, Coding, Design & Cyber Safety.
* 🪡 **[Artisan & Economic Autonomy](/economic-empowerment)** — Fair-trade craft exports and remote digital freelancing.
* 🌸 **[Wellbeing & Trauma Care](/wellbeing)** — Tele-counseling and somatic resilience circles.
* 🤝 **[Get Involved & Support](/impact)** — Partner, mentor, or donate to the global sanctuary fund.

*Feel free to ask any specific question in English, Dari (Farsi), or Pashto!*`;
}

// API Routes
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "ESIN AI Chatbot Service", timestamp: new Date().toISOString() });
});

// Chat endpoint with multi-turn support
app.post("/api/chat", async (req: Request, res: Response) => {
  const { messages, userMessage } = req.body || {};
  const query = userMessage || (Array.isArray(messages) && messages.length > 0 ? messages[messages.length - 1]?.text || messages[messages.length - 1]?.content : "") || "";

  try {
    if (!query && (!messages || !Array.isArray(messages) || messages.length === 0)) {
      res.status(400).json({ error: "Please provide a userMessage or messages array." });
      return;
    }

    const ai = getGenAI();

    // Prepare contents array for Gemini
    const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

    if (Array.isArray(messages) && messages.length > 0) {
      for (const msg of messages) {
        if (msg.role === "user" || msg.role === "assistant" || msg.role === "model") {
          contents.push({
            role: msg.role === "assistant" ? "model" : (msg.role as "user" | "model"),
            parts: [{ text: msg.content || msg.text || "" }],
          });
        }
      }
    } else if (userMessage) {
      contents.push({
        role: "user",
        parts: [{ text: userMessage }],
      });
    }

    // Try Gemini with timeout and multi-model resilience
    let replyText = "";

    // Step 1: Try gemini-3.8-flash (recommended primary model) with 5s timeout
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: contents,
          config: {
            systemInstruction: ESIN_SYSTEM_INSTRUCTION,
            temperature: 0.7,
            topP: 0.95,
          },
        }),
        5000
      );
      replyText = response.text || "";
    } catch (primaryErr: any) {
      console.warn("gemini-3.8-flash unavailable or timed out, trying gemini-flash-latest:", primaryErr?.message);
      // Step 2: Try gemini-flash-latest with 5s timeout
      try {
        const fallbackResponse = await withTimeout(
          ai.models.generateContent({
            model: "gemini-flash-latest",
            contents: contents,
            config: {
              systemInstruction: ESIN_SYSTEM_INSTRUCTION,
              temperature: 0.7,
              topP: 0.95,
            },
          }),
          5000
        );
        replyText = fallbackResponse.text || "";
      } catch (fallbackErr: any) {
        console.warn("gemini-flash-latest also unavailable, using intelligent sanctuary knowledge base:", fallbackErr?.message);
        replyText = getSmartFallbackResponse(query);
      }
    }

    if (!replyText) {
      replyText = getSmartFallbackResponse(query);
    }

    res.json({
      reply: replyText,
      role: "assistant",
    });
  } catch (error: any) {
    console.warn("Encountered error in /api/chat, providing contextual fallback:", error?.message);
    res.json({
      reply: getSmartFallbackResponse(query),
      role: "assistant",
      isFallback: true,
    });
  }
});

// Suggested Prompt Chips endpoint for quick exploration
app.get("/api/chat/suggestions", (_req: Request, res: Response) => {
  res.json({
    suggestions: [
      { id: "origin", label: "What is ESIN's founding inspiration?", prompt: "Can you share the story and inspiration behind ESIN?" },
      { id: "enroll", label: "How can an Afghan student safely enroll?", prompt: "How does confidential enrollment work for a female student in Afghanistan?" },
      { id: "learning-hub", label: "Tell me about the Digital Learning Hub", prompt: "What courses and offline learning tools are available in the Digital Learning Hub?" },
      { id: "vocational", label: "How does the artisan & economic track work?", prompt: "How does ESIN help Afghan women earn income through tailoring, crafts, and remote work?" },
      { id: "safety", label: "How is student privacy and anonymity safeguarded?", prompt: "What security and zero-knowledge encryption protocols protect learners?" },
      { id: "wellbeing", label: "What mental health & trauma care is offered?", prompt: "What psychosocial and trauma recovery support is provided to women and girls?" },
      { id: "dari-intro", label: "معرفی سازمان ایسین به زبان دری", prompt: "لطفاً درباره سازمان ایسین، اهداف و برنامه‌های آموزشی آن به زبان دری توضیح دهید." },
      { id: "pashto-intro", label: "د ایسین موسسې په اړه په پښتو معلومات", prompt: "مهرباني وکړئ د ایسین موسسې د ښوونیزو پروګرامونو په اړه په پښتو ژبه معلومات راکړئ." }
    ]
  });
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`✨ ESIN Sanctuary Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
