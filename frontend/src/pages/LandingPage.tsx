import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Circle,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Layers3,
  Network,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { LanguagePicker, useLanguage } from "../i18n";
import { SlidingHighlight } from "../components/SlidingHighlight";

export type EntryPortal = "student" | "teacher" | "researcher" | "judge";

export function LandingPage({
  onEnter,
}: {
  onEnter: (portal: EntryPortal) => void;
}) {
  const { t } = useLanguage();
  const [subject, setSubject] = useState(0);
  const subjects = [
    t("Mathematics", "คณิตศาสตร์"),
    t("Science", "วิทยาศาสตร์"),
    t("Coding", "เขียนโปรแกรม"),
  ];
  const topics = [
    [
      t("Fractions", "เศษส่วน"),
      t("Equivalent fractions", "เศษส่วนที่เท่ากัน"),
      t("Proportions", "สัดส่วน"),
    ],
    [
      t("Matter", "สสาร"),
      t("Particle model", "แบบจำลองอนุภาค"),
      t("Energy transfer", "การถ่ายโอนพลังงาน"),
    ],
    [
      t("Variables", "ตัวแปร"),
      t("Tracing values", "การติดตามค่าตัวแปร"),
      t("Loop boundaries", "ขอบเขตของลูป"),
    ],
  ][subject];
  const entry =
    (portal: EntryPortal) => (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      event.preventDefault();
      onEnter(portal);
    };
  const link = (portal: EntryPortal) => `?portal=${portal}`;
  const roles = [
    {
      portal: "student" as const,
      icon: GraduationCap,
      name: t("For students", "สำหรับนักเรียน"),
      text: t(
        "See what you understand. Choose what to practise next.",
        "ดูว่าเข้าใจเรื่องไหน และเลือกหัวข้อที่จะฝึกต่อ",
      ),
    },
    {
      portal: "teacher" as const,
      icon: Users,
      name: t("For teachers", "สำหรับครู"),
      text: t(
        "Look beyond a score. Review the reasoning behind each answer.",
        "ดูมากกว่าคะแนน พิจารณาวิธีคิดที่อยู่เบื้องหลังคำตอบ",
      ),
    },
    {
      portal: "researcher" as const,
      icon: FlaskConical,
      name: t("For researchers", "สำหรับนักวิจัย"),
      text: t(
        "Explore learning patterns with the limits of the data in view.",
        "สำรวจรูปแบบการเรียนรู้ พร้อมพิจารณาข้อจำกัดของข้อมูล",
      ),
    },
  ];
  return (
    <div className="landing">
      <a className="landing-skip" href="#landing-main">
        {t("Skip to content", "ข้ามไปยังเนื้อหา")}
      </a>
      <header className="landing-header">
        <a
          className="landing-brand"
          href={import.meta.env.BASE_URL}
          aria-label="LBA Home"
        >
          <img
            src={import.meta.env.BASE_URL + "lba-logo.svg"}
            alt=""
            width="30"
            height="30"
          />
          <span>LBA</span>
        </a>
        <nav aria-label={t("Main navigation", "เมนูหลัก")}>
          <a href="#approach">{t("Approach", "แนวทาง")}</a>
          <a href="#platform">{t("Platform", "แพลตฟอร์ม")}</a>
          <a href="#for-you">{t("For you", "สำหรับคุณ")}</a>
        </nav>
        <div className="landing-header-actions">
          <LanguagePicker />
          <a
            className="landing-login"
            href={link("student")}
            onClick={entry("student")}
          >
            {t("Log in", "เข้าสู่ระบบ")}
          </a>
          <a
            className="landing-nav-cta"
            href={link("judge")}
            onClick={entry("judge")}
          >
            {t("Explore LBA", "ทดลองชม LBA")}
            <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      <main id="landing-main" tabIndex={-1}>
        <section
          className="landing-hero landing-container"
          aria-labelledby="landing-title"
        >
          <div className="landing-eyebrow">
            <span />
            {t("LEARNING BOTTLENECK ANALYZER", "LEARNING BOTTLENECK ANALYZER")}
            <span className="landing-beta">RESEARCH MVP</span>
          </div>
          <h1 id="landing-title">
            <span>
              {t("Understand the stumbling blocks.", "เข้าใจจุดที่ติดขัด")}
            </span>
            <span>{t("Find a way forward.", "ไปต่อได้ตรงจุด")}</span>
          </h1>
          <p>
            {t(
              "A clearer picture of learning. Connect answers, reasoning and knowledge — to choose a next step worth exploring.",
              "มองการเรียนรู้ให้ชัดขึ้น เชื่อมคำตอบ วิธีคิด และความรู้เข้าด้วยกัน เพื่อเลือกขั้นตอนต่อไปที่เหมาะกับผู้เรียน",
            )}
          </p>
          <div className="landing-hero-actions">
            <a
              className="landing-cta"
              href={link("student")}
              onClick={entry("student")}
            >
              {t("Start your learning journey", "เริ่มต้นเส้นทางการเรียนรู้")}
              <ArrowRight size={17} />
            </a>
            <a
              className="landing-text-link"
              href={link("judge")}
              onClick={entry("judge")}
            >
              {t("View the judge preview", "ชมตัวอย่างสำหรับกรรมการ")}
              <ChevronRight size={16} />
            </a>
          </div>
          <div className="landing-product" id="platform">
            <div className="landing-product-bar">
              <div className="landing-window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <span>LBA / {t("Learning workspace", "พื้นที่การเรียนรู้")}</span>
              <span className="landing-sample-label">
                {t(
                  "Illustrative preview · sample data",
                  "ตัวอย่างหน้าจอ · ข้อมูลสาธิต",
                )}
              </span>
            </div>
            <div className="landing-product-body">
              <aside className="landing-product-sidebar" aria-hidden="true">
                <div className="landing-mini-brand">
                  <img
                    src={import.meta.env.BASE_URL + "lba-logo.svg"}
                    alt=""
                    width="22"
                    height="22"
                  />{" "}
                  LBA <span>⌘ K</span>
                </div>
                <span className="landing-sidebar-label">
                  {t("WORKSPACE", "พื้นที่การเรียนรู้")}
                </span>
                <div className="landing-sidebar-current">
                  <Layers3 size={15} />
                  {t("Overview", "ภาพรวม")}
                </div>
                <div>
                  <BookOpen size={15} />
                  {t("Assessments", "แบบประเมิน")}
                </div>
                <div>
                  <Network size={15} />
                  {t("Knowledge graph", "แผนผังความรู้")}
                </div>
                <div>
                  <ScanLine size={15} />
                  {t("Evidence", "หลักฐาน")}
                </div>
                <span className="landing-sidebar-bottom">
                  <ShieldCheck size={14} />
                  {t("Your learning, in focus", "เข้าใจการเรียนรู้ของคุณ")}
                </span>
              </aside>
              <div className="landing-product-content">
                <div className="landing-product-heading">
                  <div>
                    <span className="landing-kicker">
                      {t("YOUR NEXT CHAPTER", "ก้าวต่อไปของคุณ")}
                    </span>
                    <h2>
                      {t(
                        "Every connection counts.",
                        "ทุกความเข้าใจ เชื่อมถึงกัน",
                      )}
                    </h2>
                    <p>
                      {t(
                        "Explore a subject. Follow the learning path.",
                        "เลือกรายวิชา แล้วสำรวจเส้นทางการเรียนรู้",
                      )}
                    </p>
                  </div>
                  <span className="landing-view-tag">
                    <GitBranch size={14} />
                    {t("Learning tree", "ต้นไม้ความรู้")}
                  </span>
                </div>
                <div
                  className="landing-subjects sliding-group"
                  role="group"
                  aria-label={t("Preview subject", "รายวิชาในตัวอย่าง")}
                >
                  <SlidingHighlight activeKey={String(subject)} />
                  {subjects.map((name, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={i === subject}
                      data-slide-active={i === subject}
                      onClick={() => setSubject(i)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <div
                  className="landing-path"
                  key={subject}
                  aria-label={t(
                    "Illustrative learning path",
                    "ตัวอย่างเส้นทางการเรียนรู้",
                  )}
                >
                  <div className="landing-path-line" aria-hidden="true" />
                  {topics.map((topic, i) => (
                    <div
                      className={`landing-node landing-node-${i}`}
                      key={topic}
                    >
                      <span className="landing-node-dot">
                        {i === 0 ? (
                          <Check size={17} />
                        ) : i === 1 ? (
                          <ScanLine size={17} />
                        ) : (
                          <Circle size={16} />
                        )}
                      </span>
                      <span className="landing-node-caption">
                        {t("CONCEPT", "หัวข้อความรู้")} 0{i + 1}
                      </span>
                      <strong>{topic}</strong>
                      <span className="landing-node-state">
                        {i === 0
                          ? t("Answered", "ตอบแล้ว")
                          : i === 1
                            ? t("Worth revisiting", "ลองทบทวน")
                            : t("Next to explore", "สำรวจต่อ")}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="landing-preview-note">
                  <Sparkles size={16} />
                  <div>
                    <strong>
                      {t(
                        "A better question comes next.",
                        "คำถามที่ดี ช่วยให้เห็นวิธีคิด",
                      )}
                    </strong>
                    <p>
                      {t(
                        "Review the answer and its explanation before drawing a conclusion.",
                        "พิจารณาคำตอบและคำอธิบายร่วมกัน ก่อนสรุปความเข้าใจ",
                      )}
                    </p>
                  </div>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>
        <section
          className="landing-approach landing-container"
          id="approach"
          aria-labelledby="approach-title"
        >
          <div className="landing-section-lead">
            <span className="landing-kicker">
              01 / {t("THE APPROACH", "แนวทางของเรา")}
            </span>
            <h2 id="approach-title">
              {t("A score is a starting point.", "คะแนนคือจุดเริ่มต้น")}
              <span>
                {t("Understanding goes deeper.", "ความเข้าใจอยู่ลึกกว่านั้น")}
              </span>
            </h2>
            <p>
              {t(
                "LBA brings the pieces together, while keeping the evidence behind each interpretation visible.",
                "LBA ช่วยเชื่อมข้อมูลการเรียนรู้ พร้อมแสดงหลักฐานที่ใช้ประกอบการตีความในแต่ละขั้นตอน",
              )}
            </p>
          </div>
          <div className="landing-steps">
            {[
              {
                icon: BookOpen,
                title: t("Begin with an answer", "เริ่มจากคำตอบ"),
                text: t(
                  "Record answers, explanations and confidence together. Keep the original response in view.",
                  "เก็บคำตอบ คำอธิบาย และความมั่นใจร่วมกัน โดยยังดูคำตอบต้นฉบับได้",
                ),
              },
              {
                icon: GitBranch,
                title: t("Follow the connections", "เชื่อมโยงความรู้"),
                text: t(
                  "Explore related concepts and possible gaps. Treat each interpretation as something to check.",
                  "สำรวจหัวข้อที่เกี่ยวข้องและจุดที่อาจติดขัด แล้วใช้คำถามเพิ่มเติมตรวจสอบ",
                ),
              },
              {
                icon: ScanLine,
                title: t("Choose the next step", "เลือกก้าวต่อไป"),
                text: t(
                  "Teachers review the evidence, choose practice and compare later responses with care.",
                  "ครูทบทวนหลักฐาน เลือกกิจกรรมฝึก และพิจารณาคำตอบครั้งถัดไปอย่างรอบคอบ",
                ),
              },
            ].map((step, i) => (
              <article key={i}>
                <div>
                  <step.icon size={22} />
                  <span>0{i + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section
          className="landing-roles landing-container"
          id="for-you"
          aria-labelledby="roles-title"
        >
          <div className="landing-section-lead">
            <span className="landing-kicker">
              02 / {t("A SHARED PICTURE", "มองการเรียนรู้ร่วมกัน")}
            </span>
            <h2 id="roles-title">
              {t("Different perspectives.", "ต่างบทบาท")}
              <span>
                {t("One learning journey.", "เส้นทางการเรียนรู้เดียวกัน")}
              </span>
            </h2>
          </div>
          <div className="landing-role-grid">
            {roles.map((role) => (
              <a
                href={link(role.portal)}
                onClick={entry(role.portal)}
                key={role.portal}
              >
                <role.icon size={24} />
                <h3>{role.name}</h3>
                <p>{role.text}</p>
                <span>
                  {t("Open sign-in", "เข้าสู่ระบบ")}
                  <ArrowUpRight size={16} />
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="landing-end landing-container">
          <ShieldCheck size={24} />
          <h2>
            {t(
              "Clear evidence. Careful conclusions.",
              "หลักฐานชัด สรุปอย่างรอบคอบ",
            )}
          </h2>
          <p>
            {t(
              "LBA is a research MVP. AI assistance is advisory; example content and software demonstrations do not establish educational validity.",
              "LBA เป็นระบบต้นแบบเพื่อการวิจัย AI ช่วยเสนอแนวทางประกอบการพิจารณา ข้อมูลตัวอย่างและการสาธิตยังไม่ใช่หลักฐานยืนยันประสิทธิผลทางการศึกษา",
            )}
          </p>
          <a
            className="landing-cta"
            href={link("judge")}
            onClick={entry("judge")}
          >
            {t("Explore the platform", "ลองสำรวจแพลตฟอร์ม")}
            <ArrowRight size={17} />
          </a>
        </section>
      </main>
      <footer className="landing-footer landing-container">
        <span>
          LBA <span>Learning Bottleneck Analyzer</span>
        </span>
        <span>{t("Built around understanding.", "เริ่มต้นจากความเข้าใจ")}</span>
        <a href={link("judge")} onClick={entry("judge")}>
          {t("Judge preview", "พื้นที่กรรมการ")}
          <ArrowUpRight size={13} />
        </a>
      </footer>
    </div>
  );
}
