"use client";
import React, { useEffect, useState } from "react";

type PageKey =
  | "overview" | "users" | "finance" | "therapists"
  | "assess" | "training" | "assistant" | "planner"
  | "couple" | "children" | "events" | "school"
  | "club" | "coaches" | "booking" | "messages"
  | "profile" | "library" | "agent" | "content" | "settings";

const NAV_ITEMS: { section: string; items: { id: PageKey; ico: string; label: string }[] }[] = [
  {
    section: "مدیریت و نظارت",
    items: [
      { id: "overview", ico: "⌂", label: "نمای کلی" },
      { id: "users", ico: "♙", label: "کاربران و نقش‌ها" },
      { id: "finance", ico: "▤", label: "مالی و حسابداری" },
      { id: "therapists", ico: "✚", label: "درمانگران" },
    ],
  },
  {
    section: "محصول و خدمات",
    items: [
      { id: "assess", ico: "◉", label: "مرکز ارزیابی" },
      { id: "training", ico: "⌁", label: "آزمایشگاه تمرین" },
      { id: "assistant", ico: "✧", label: "دستیار هوشمند" },
      { id: "planner", ico: "▦", label: "پلنر و مسیر رشد" },
      { id: "couple", ico: "♡", label: "زوج و خانواده" },
      { id: "children", ico: "♧", label: "کودک و والدین" },
      { id: "events", ico: "▣", label: "رویدادها و کارگاه‌ها" },
      { id: "school", ico: "▤", label: "مدرسه پیرانه" },
      { id: "club", ico: "♧", label: "باشگاه و انجمن" },
      { id: "coaches", ico: "✦", label: "مربیان و کوچ‌ها" },
      { id: "booking", ico: "◷", label: "نوبت‌دهی و جلسات" },
      { id: "messages", ico: "✉", label: "پیام‌ها و اعلان‌ها" },
      { id: "profile", ico: "♙", label: "پروفایل و پرونده" },
      { id: "library", ico: "▧", label: "کتابخانه و رسانه" },
      { id: "agent", ico: "⌘", label: "عامل‌های هوشمند" },
    ],
  },
  {
    section: "رسانه و تنظیمات",
    items: [
      { id: "content", ico: "▧", label: "محتوا و انتشار" },
      { id: "settings", ico: "⚙", label: "تنظیمات پلتفرم" },
    ],
  },
];

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

export default function Home() {
  const [page, setPage] = useState<PageKey>("overview");
  const [role, setRole] = useState<"admin" | "therapist" | "client">("admin");
  const [toastMsg, setToastMsg] = useState<string>("");
  const [token, setToken] = useState<string>("");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPass, setAuthPass] = useState<string>("");
  const [authName, setAuthName] = useState<string>("");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const [users, setUsers] = useState([
    { name: "نگار محمدی", role: "مراجع", plan: "شش‌ماهه · ۱ میلیون", status: "فعال", date: "۱۴۰۵/۱۲/۱۰" },
    { name: "دکتر آرمان رضایی", role: "درمانگر", plan: "شش‌ماهه · ۳ میلیون", status: "فعال", date: "۱۴۰۵/۱۱/۲۸" },
    { name: "سارا کریمی", role: "مراجع", plan: "شش‌ماهه · ۱ میلیون", status: "تمدید نزدیک", date: "۱۴۰۵/۰۹/۰۵" },
  ]);
  const [uName, setUName] = useState("");
  const [uRole, setURole] = useState("مراجع");

  const [txs, setTxs] = useState([
    { id: "TX-1042", desc: "تمدید اشتراک", account: "مراجع · کیف پول", amount: 1000000, status: "موفق" },
    { id: "TX-1041", desc: "شارژ تشویقی", account: "مراجع · کیف پول", amount: 250000, status: "ثبت‌شده" },
    { id: "TX-1040", desc: "هزینه جلسه", account: "حساب درمانگر", amount: 900000, status: "در انتظار تسویه" },
  ]);
  const [txDesc, setTxDesc] = useState("");
  const [txAmount, setTxAmount] = useState("");

  const [therapists, setTherapists] = useState([
    { name: "دکتر آرمان رضایی", spec: "روان‌درمانی شناختی‌رفتاری (CBT)", fee: 900000, clients: 12 },
    { name: "الهام کاظمی", spec: "طرح‌واره‌درمانی و تنظیم هیجان", fee: 850000, clients: 9 },
  ]);

  const [assessments, setAssessments] = useState([
    { title: "اهمال‌کاری", desc: "الگوهای تعویق و دشواری آغاز کار", badge: "خودارزیابی", score: null as number | null },
    { title: "توجه و تمرکز", desc: "غربالگری اولیه توجه و کارکرد اجرایی", badge: "غربالگری", score: null as number | null },
    { title: "ارزش‌های فردی", desc: "هم‌راستایی انتخاب‌های روزمره با ارزش‌ها", badge: "خودشناسی", score: null as number | null },
    { title: "کمال‌گرایی", desc: "استانداردهای سخت‌گیرانه و خودانتقادی", badge: "خودارزیابی", score: null as number | null },
    { title: "تنظیم هیجان", desc: "راهبردهای شناختی و هیجانی", badge: "خودارزیابی", score: null as number | null },
    { title: "استعداد و تناسب شغلی", desc: "علایق و ترجیحات محیط کار", badge: "اکتشافی", score: null as number | null },
  ]);

  const [trainings, setTrainings] = useState([
    { title: "توجه و تمرکز", desc: "تمرین توجه پایدار و کنترل حواس‌پرتی", progress: 68 },
    { title: "حافظه کاری", desc: "نگهداری و جابه‌جایی اطلاعات", progress: 42 },
    { title: "انعطاف شناختی", desc: "تغییر زاویه دید و حل مسئله", progress: 55 },
    { title: "آغازگری و استمرار", desc: "شروع کوچک و استمرار هدفمند", progress: 34 },
    { title: "تنظیم هیجان", desc: "مکث پیش از پاسخ و تحمل پریشانی", progress: 73 },
    { title: "کودک و نوجوان", desc: "بازی‌های رشدی متناسب با سن", progress: 25 },
  ]);

  const [chat, setChat] = useState([
    { sender: "ai", text: "سلام! به زیست‌بوم پیرانه خوش آمدید. درباره چه موضوعی از خودشناسی یا مسیر رشد گفت‌وگو کنیم؟" },
  ]);
  const [chatInput, setChatInput] = useState("");

  const [planner, setPlanner] = useState([
    { title: "۱۰ دقیقه تمرین توجه", cat: "تمرین شناختی", done: true },
    { title: "ثبت یک موقعیت هیجانی", cat: "خودمشاهده‌گری", done: false },
    { title: "گام اول یک کار عقب‌افتاده", cat: "آغازگری", done: false },
  ]);
  const [plTitle, setPlTitle] = useState("");

  const [coupleItems, setCoupleItems] = useState([
    { trigger: "تأخیر در پاسخ پیام‌ها", need: "احساس اهمیت و پیش‌بینی‌پذیری", step: "گفت‌وگوی ۱۵ دقیقه‌ای بدون گوشی" },
  ]);
  const [childrenList, setChildrenList] = useState([
    { name: "آوا", age: "۸ سال · دبستان", focus: "توجه و صبر در نوبت‌گیری" },
  ]);
  const [eventsList, setEventsList] = useState([
    { title: "کارگاه آنلاین تنظیم هیجان", mode: "آنلاین", date: "پنج‌شنبه ۱۸:۰۰", joined: 18 },
  ]);
  const [coursesList, setCoursesList] = useState([
    { title: "بنیان‌های خودشناسی و ژرف‌اندیشی", audience: "عموم", progress: 40 },
  ]);
  const [clubList, setClubList] = useState([
    { topic: "چالش شروع ۵ دقیقه‌ای", body: "امروز یک گام کوچک برداشتم و استمرار را حفظ کردم." },
  ]);
  const [coachesList, setCoachesList] = useState([
    { name: "مریم صادقی", area: "کوچینگ توسعه فردی و شغلی", plan: "جلسات هفتگی هدف‌گذاری" },
  ]);
  const [bookingsList, setBookingsList] = useState([
    { client: "نگار محمدی", provider: "دکتر آرمان رضایی", slot: "دوشنبه ۱۷:۰۰", status: "تأییدشده" },
  ]);
  const [messagesList, setMessagesList] = useState([
    { to: "همه اعضا", text: "نسخه یکپارچه پیرانه با ۲۱ بخش فعال شد.", unread: true },
  ]);
  const [profileInfo, setProfileInfo] = useState({
    name: "مدیریت پیرانه",
    goal: "تقویت خودشناسی و استمرار در رشد",
    notes: "پرونده و یادداشت‌های مسیر رشد",
  });
  const [libraryList, setLibraryList] = useState([
    { title: "مراقبه کوتاه بازگشت به لحظه", kind: "صوتی / مراقبه", summary: "تمرین ۵ دقیقه‌ای آرام‌سازی" },
  ]);
  const [agentsList, setAgentsList] = useState([
    { name: "عامل پشتیبانی", desc: "پاسخ به پرسش‌های عمومی و راهنمایی", active: true },
    { name: "عامل مسیر رشد", desc: "پیشنهاد تمرین متناسب با اهداف", active: true },
    { name: "عامل عملیات مدیر", desc: "گزارش‌گیری با تأیید انسانی", active: false },
  ]);
  const [contentsList, setContentsList] = useState([
    { title: "چرا شروع کردن اغلب سخت‌تر است؟", source: "روان‌شناسی انگیزش", status: "منتشرشده", body: "تعریف گام اول کوچک و شفاف به شروع کار کمک می‌کند." },
  ]);
  const [apiBaseSetting, setApiBaseSetting] = useState(API_BASE);

  const notify = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(""), 2400);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("piraneh_next_state");
      if (saved) {
        const d = JSON.parse(saved);
        if (d.users) setUsers(d.users);
        if (d.txs) setTxs(d.txs);
        if (d.planner) setPlanner(d.planner);
        if (d.trainings) setTrainings(d.trainings);
        if (d.assessments) setAssessments(d.assessments);
        if (d.chat) setChat(d.chat);
        if (d.bookingsList) setBookingsList(d.bookingsList);
        if (d.messagesList) setMessagesList(d.messagesList);
        if (d.profileInfo) setProfileInfo(d.profileInfo);
        if (d.contentsList) setContentsList(d.contentsList);
      }
      const tk = localStorage.getItem("piraneh_jwt");
      if (tk) setToken(tk);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "piraneh_next_state",
        JSON.stringify({ users, txs, planner, trainings, assessments, chat, bookingsList, messagesList, profileInfo, contentsList })
      );
    } catch {}
  }, [users, txs, planner, trainings, assessments, chat, bookingsList, messagesList, profileInfo, contentsList]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    const base = apiBaseSetting.trim();
    if (!base) {
      notify("آدرس API سرور را در تنظیمات وارد کنید یا از حالت محلی استفاده کنید.");
      return;
    }
    try {
      if (authMode === "register") {
        const r = await fetch(`${base}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail, full_name: authName || "کاربر پیرانه", password: authPass }),
        });
        if (!r.ok) throw new Error("خطا در ثبت‌نام");
        notify("ثبت‌نام انجام شد؛ اکنون وارد شوید.");
        setAuthMode("login");
        return;
      }
      const r = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPass }),
      });
      const data = await r.json();
      if (!r.ok || !data.access_token) throw new Error(data.detail || "ورود ناموفق");
      setToken(data.access_token);
      localStorage.setItem("piraneh_jwt", data.access_token);
      notify("ورود به سرور مرکزی با موفقیت انجام شد.");
    } catch (err: any) {
      notify(err?.message || "ارتباط با سرور برقرار نشد");
    }
  }

  const totalAmount = txs.reduce((a, b) => a + Number(b.amount || 0), 0);
  const donePlanner = planner.filter((p) => p.done).length;
  const plannerPct = planner.length ? Math.round((donePlanner / planner.length) * 100) : 0;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">پ</div>
          <div>
            <strong>پیرانه</strong>
            <small>زیست‌بوم خودشناسی و رشد</small>
          </div>
        </div>
        <div className="nav">
          {NAV_ITEMS.map((grp) => (
            <React.Fragment key={grp.section}>
              <div className="navlabel">{grp.section}</div>
              {grp.items.map((it) => (
                <button key={it.id} className={page === it.id ? "active" : ""} onClick={() => setPage(it.id)}>
                  <span className="ico">{it.ico}</span>
                  {it.label}
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="sidefoot">
          پیرانه · نسخه کامل وب‌اپلیکیشن و آماده استقرار روی سرور
          {token ? " · متصل به سرور" : " · حالت محلی/آماده سرور"}
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div className="crumb">فضای پیرانه / <b>{NAV_ITEMS.flatMap((g) => g.items).find((x) => x.id === page)?.label}</b></div>
          <div className="top-actions">
            <span className="pill">🇮🇷 فارسی</span>
            <span className="pill" style={{ cursor: "pointer" }} onClick={() => setPage("messages")}>
              اعلان‌ها · {messagesList.filter((m) => m.unread).length}
            </span>
            <select className="pill" value={role} onChange={(e) => setRole(e.target.value as any)}>
              <option value="admin">مدیرعامل</option>
              <option value="therapist">درمانگر</option>
              <option value="client">مراجع</option>
            </select>
            <div className="avatar">پ</div>
          </div>
        </header>

        <div className="content">
          {page === "overview" && (
            <>
              <div className="welcome">
                <div>
                  <h1>خوش آمدید به زیست‌بوم پیرانه</h1>
                  <p>همه ۲۱ مؤلفه به‌صورت تعاملی در دسترس‌اند و آماده اتصال به سرور مرکزی PostgreSQL/FastAPI هستند</p>
                </div>
                <button className="btn" onClick={() => setPage("users")}>＋ مدیریت کاربران</button>
              </div>
              <div className="grid stats">
                <div className="card"><div className="stat-top"><span>کاربران ثبت‌شده</span><span className="stat-icon">♙</span></div><div className="stat-value">{users.length}</div><div className="stat-note">قابل افزودن و فیلتر</div></div>
                <div className="card"><div className="stat-top"><span>جمع تراکنش‌ها</span><span className="stat-icon">◈</span></div><div className="stat-value">{totalAmount.toLocaleString("fa-IR")}</div><div className="stat-note">تومان · محاسبه زنده</div></div>
                <div className="card"><div className="stat-top"><span>جلسات نوبت‌دهی</span><span className="stat-icon">▣</span></div><div className="stat-value">{bookingsList.length}</div><div className="stat-note">در بخش نوبت‌دهی</div></div>
                <div className="card"><div className="stat-top"><span>پیشرفت پلنر امروز</span><span className="stat-icon">◷</span></div><div className="stat-value">{plannerPct}٪</div><div className="stat-note">{donePlanner} از {planner.length} گام انجام‌شده</div></div>
              </div>
              <div className="grid cards-grid">
                <div className="card feature"><div className="bigico">◉</div><h3>مرکز ارزیابی</h3><p>اجرای خودسنجی‌های ساختاریافته و ثبت امتیاز</p><div className="actions"><button className="btn secondary sm" onClick={() => setPage("assess")}>ورود</button></div></div>
                <div className="card feature"><div className="bigico">▦</div><h3>پلنر و مسیر رشد</h3><p>ثبت هدف و تیک زدن وظایف روزانه</p><div className="actions"><button className="btn secondary sm" onClick={() => setPage("planner")}>ورود</button></div></div>
                <div className="card feature"><div className="bigico">✧</div><h3>دستیار هوشمند</h3><p>گفت‌وگو و همراهی با رعایت مرزهای اخلاقی</p><div className="actions"><button className="btn secondary sm" onClick={() => setPage("assistant")}>ورود</button></div></div>
              </div>
            </>
          )}

          {page === "users" && (
            <>
              <div className="welcome"><div><h1>کاربران و نقش‌ها</h1><p>مدیریت اعضا و نقش‌های مدیرعامل، درمانگر و مراجع</p></div></div>
              <div className="form-panel">
                <div className="form-grid">
                  <input placeholder="نام کاربر" value={uName} onChange={(e) => setUName(e.target.value)} />
                  <select value={uRole} onChange={(e) => setURole(e.target.value)}>
                    <option value="مراجع">مراجع</option>
                    <option value="درمانگر">درمانگر</option>
                    <option value="والد">والد</option>
                  </select>
                  <button className="btn sm" onClick={() => {
                    if (!uName.trim()) return notify("نام کاربر را وارد کنید");
                    setUsers([{ name: uName.trim(), role: uRole, plan: "شش‌ماهه", status: "فعال", date: "۱۴۰۵/۰۹/۱۴" }, ...users]);
                    setUName("");
                    notify("کاربر افزوده شد");
                  }}>افزودن کاربر</button>
                </div>
              </div>
              <div className="tablewrap"><table className="table"><thead><tr><th>نام</th><th>نقش</th><th>اشتراک</th><th>وضعیت</th><th>تاریخ</th></tr></thead><tbody>
                {users.map((u, i) => <tr key={i}><td>{u.name}</td><td>{u.role}</td><td>{u.plan}</td><td><span className="tag">{u.status}</span></td><td>{u.date}</td></tr>)}
              </tbody></table></div>
            </>
          )}

          {page === "finance" && (
            <>
              <div className="welcome"><div><h1>مالی و حسابداری</h1><p>ثبت تراکنش و مشاهده جمع کل</p></div></div>
              <div className="form-panel">
                <div className="form-grid">
                  <input placeholder="شرح تراکنش" value={txDesc} onChange={(e) => setTxDesc(e.target.value)} />
                  <input type="number" placeholder="مبلغ (تومان)" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} />
                  <button className="btn sm" onClick={() => {
                    if (!txDesc.trim() || !Number(txAmount)) return notify("شرح و مبلغ معتبر وارد کنید");
                    setTxs([{ id: `TX-${1043 + txs.length}`, desc: txDesc.trim(), account: "مراجع · کیف پول", amount: Number(txAmount), status: "ثبت‌شده" }, ...txs]);
                    setTxDesc(""); setTxAmount("");
                    notify("تراکنش ثبت شد");
                  }}>ثبت تراکنش</button>
                </div>
              </div>
              <div className="tablewrap"><table className="table"><thead><tr><th>شناسه</th><th>شرح</th><th>حساب</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>
                {txs.map((t) => <tr key={t.id}><td>{t.id}</td><td>{t.desc}</td><td>{t.account}</td><td>{Number(t.amount).toLocaleString("fa-IR")} تومان</td><td><span className="tag">{t.status}</span></td></tr>)}
              </tbody></table></div>
            </>
          )}

          {page === "therapists" && (
            <>
              <div className="welcome"><div><h1>درمانگران</h1><p>فهرست متخصصان و تعرفه جلسات</p></div></div>
              <div className="grid cards-grid">
                {therapists.map((t, i) => (
                  <div className="card feature" key={i}>
                    <div className="bigico">✚</div><h3>{t.name}</h3><p>{t.spec}</p>
                    <small className="muted">تعرفه: {t.fee.toLocaleString("fa-IR")} تومان · مراجعان: {t.clients}</small>
                    <div className="actions"><button className="btn secondary sm" onClick={() => {
                      const next = [...therapists]; next[i].clients += 1; setTherapists(next); notify("مراجع اضافه شد");
                    }}>＋ مراجع</button></div>
                  </div>
                ))}
              </div>
            </>
          )}

          {page === "assess" && (
            <>
              <div className="welcome"><div><h1>مرکز ارزیابی</h1><p>ابزارهای خودشناسی و غربالگری اولیه (غیرتشخیصی)</p></div></div>
              <div className="notice">نتایج ارزیابی‌ها صرفاً برای خودشناسی و راهنمایی اولیه هستند و جایگزین تشخیص بالینی نیستند.</div>
              <div className="grid cards-grid">
                {assessments.map((a, i) => (
                  <div className="card feature" key={i}>
                    <div className="bigico">◉</div><h3>{a.title}</h3><p>{a.desc}</p>
                    <div><span className="tag">{a.badge}</span> {a.score !== null && <span className="tag gold">امتیاز: {a.score}٪</span>}</div>
                    <div className="actions"><button className="btn secondary sm" onClick={() => {
                      const sc = 65 + ((i * 7) % 28);
                      const next = [...assessments]; next[i].score = sc; setAssessments(next);
                      notify(`نتیجه ${a.title}: ${sc}٪ ثبت شد`);
                    }}>ثبت خودسنجی سریع</button></div>
                  </div>
                ))}
              </div>
            </>
          )}

          {page === "training" && (
            <>
              <div className="welcome"><div><h1>آزمایشگاه تمرین</h1><p>تمرین‌های مهارت‌آموزی و پایش درصد پیشرفت</p></div></div>
              <div className="grid cards-grid">
                {trainings.map((tr, i) => (
                  <div className="card feature" key={i}>
                    <div className="bigico">⌁</div><h3>{tr.title}</h3><p>{tr.desc}</p>
                    <div className="progress"><span style={{ width: `${tr.progress}%` }} /></div>
                    <small className="muted">پیشرفت: {tr.progress}٪</small>
                    <div className="actions"><button className="btn secondary sm" onClick={() => {
                      const next = [...trainings]; next[i].progress = Math.min(100, next[i].progress + 10); setTrainings(next);
                      notify("یک جلسه تمرین ثبت شد");
                    }}>＋ ثبت تمرین (+۱۰٪)</button></div>
                  </div>
                ))}
              </div>
            </>
          )}

          {page === "assistant" && (
            <>
              <div className="welcome"><div><h1>دستیار هوشمند</h1><p>همراهی فکری و تأمل ساختاریافته با رعایت مرزهای حرفه‌ای</p></div></div>
              <div className="card">
                <div className="chatbox">
                  {chat.map((m, i) => <div key={i} className={`bubble ${m.sender}`}>{m.text}</div>)}
                </div>
                <div className="chatrow">
                  <input placeholder="پیام خود را بنویسید..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => {
                    if (e.key === "Enter" && chatInput.trim()) {
                      const txt = chatInput.trim();
                      setChat([...chat, { sender: "user", text: txt }, { sender: "ai", text: `درباره «${txt}»: پیشنهاد می‌کنم یک گام کوچک و روشن برای امروز انتخاب کنید. (پاسخ راهنما؛ جایگزین مشاوره بالینی نیست.)` }]);
                      setChatInput("");
                    }
                  }} />
                  <button className="btn" onClick={() => {
                    if (!chatInput.trim()) return;
                    const txt = chatInput.trim();
                    setChat([...chat, { sender: "user", text: txt }, { sender: "ai", text: `درباره «${txt}»: پیشنهاد می‌کنم یک گام کوچک و روشن برای امروز انتخاب کنید. (پاسخ راهنما؛ جایگزین مشاوره بالینی نیست.)` }]);
                    setChatInput("");
                  }}>ارسال</button>
                </div>
              </div>
            </>
          )}

          {page === "planner" && (
            <>
              <div className="welcome"><div><h1>پلنر و مسیر رشد</h1><p>برنامه روزانه و پیگیری هدف‌ها</p></div></div>
              <div className="form-panel">
                <div className="form-grid">
                  <input placeholder="عنوان کار امروز" value={plTitle} onChange={(e) => setPlTitle(e.target.value)} />
                  <button className="btn sm" onClick={() => {
                    if (!plTitle.trim()) return;
                    setPlanner([...planner, { title: plTitle.trim(), cat: "مسیر رشد", done: false }]);
                    setPlTitle("");
                  }}>افزودن به برنامه</button>
                </div>
              </div>
              <div className="card">
                {planner.map((p, i) => (
                  <label className="item" key={i} style={{ cursor: "pointer" }}>
                    <input type="checkbox" checked={p.done} onChange={() => {
                      const next = [...planner]; next[i].done = !next[i].done; setPlanner(next);
                    }} />
                    <span style={{ textDecoration: p.done ? "line-through" : "none" }}>{p.title}</span>
                  </label>
                ))}
              </div>
            </>
          )}

          {page === "couple" && (
            <div className="grid two">
              <div className="card"><h2>زوج و خانواده</h2><p className="muted">ثبت چرخه تعامل و تمرین مشترک با حفظ حریم خصوصی هر فرد.</p>{coupleItems.map((c, i) => <div className="item" key={i}><b>{c.trigger}</b> — نیاز: {c.need} · گام: {c.step}</div>)}</div>
              <div className="card"><h2>ایمنی و مرزها</h2><p className="muted">در صورت وجود خشونت یا تهدید، ارزیابی ایمنی و کمک تخصصی در اولویت است.</p></div>
            </div>
          )}

          {page === "children" && (
            <div className="grid cards-grid">
              {childrenList.map((c, i) => <div className="card feature" key={i}><div className="bigico">♧</div><h3>{c.name}</h3><p>{c.age} · {c.focus}</p></div>)}
            </div>
          )}

          {page === "events" && (
            <div className="grid cards-grid">
              {eventsList.map((ev, i) => (
                <div className="card feature" key={i}>
                  <div className="bigico">▣</div><h3>{ev.title}</h3><p>{ev.mode} · {ev.date}</p>
                  <span className="tag">ثبت‌نام‌شده: {ev.joined}</span>
                  <div className="actions"><button className="btn secondary sm" onClick={() => {
                    const next = [...eventsList]; next[i].joined += 1; setEventsList(next); notify("ثبت‌نام ثبت شد");
                  }}>ثبت‌نام</button></div>
                </div>
              ))}
            </div>
          )}

          {page === "school" && (
            <div className="grid cards-grid">
              {coursesList.map((c, i) => (
                <div className="card feature" key={i}>
                  <div className="bigico">▤</div><h3>{c.title}</h3><p>مخاطب: {c.audience}</p>
                  <div className="progress"><span style={{ width: `${c.progress}%` }} /></div>
                  <div className="actions"><button className="btn secondary sm" onClick={() => {
                    const next = [...coursesList]; next[i].progress = Math.min(100, next[i].progress + 20); setCoursesList(next);
                  }}>پیشروی (+۲۰٪)</button></div>
                </div>
              ))}
            </div>
          )}

          {page === "club" && (
            <div className="card"><h2>باشگاه و انجمن</h2>{clubList.map((p, i) => <div className="item" key={i}><b>{p.topic}</b>: {p.body}</div>)}</div>
          )}

          {page === "coaches" && (
            <div className="grid cards-grid">
              {coachesList.map((c, i) => <div className="card feature" key={i}><div className="bigico">✦</div><h3>{c.name}</h3><p>{c.area}</p><small className="muted">{c.plan}</small></div>)}
            </div>
          )}

          {page === "booking" && (
            <div className="tablewrap"><table className="table"><thead><tr><th>مراجع</th><th>متخصص</th><th>زمان</th><th>وضعیت</th></tr></thead><tbody>
              {bookingsList.map((b, i) => <tr key={i}><td>{b.client}</td><td>{b.provider}</td><td>{b.slot}</td><td><span className="tag">{b.status}</span></td></tr>)}
            </tbody></table></div>
          )}

          {page === "messages" && (
            <div className="card"><h2>پیام‌ها و اعلان‌ها</h2>{messagesList.map((m, i) => <div className="item" key={i}><b>به {m.to}:</b> {m.text}</div>)}</div>
          )}

          {page === "profile" && (
            <div className="card">
              <h2>پروفایل و پرونده</h2>
              <div className="form-grid">
                <input value={profileInfo.name} onChange={(e) => setProfileInfo({ ...profileInfo, name: e.target.value })} placeholder="نام" />
                <input value={profileInfo.goal} onChange={(e) => setProfileInfo({ ...profileInfo, goal: e.target.value })} placeholder="هدف" />
              </div>
              <textarea rows={3} value={profileInfo.notes} onChange={(e) => setProfileInfo({ ...profileInfo, notes: e.target.value })} />
              <div style={{ marginTop: 10 }}><button className="btn sm" onClick={() => notify("پروفایل ذخیره شد")}>ذخیره</button></div>
            </div>
          )}

          {page === "library" && (
            <div className="grid cards-grid">
              {libraryList.map((l, i) => <div className="card feature" key={i}><div className="bigico">▧</div><h3>{l.title}</h3><p>{l.summary}</p><span className="tag">{l.kind}</span></div>)}
            </div>
          )}

          {page === "agent" && (
            <div className="grid cards-grid">
              {agentsList.map((a, i) => (
                <div className="card feature" key={i}>
                  <div className="bigico">⌘</div><h3>{a.name}</h3><p>{a.desc}</p>
                  <span className={`tag ${a.active ? "" : "gold"}`}>{a.active ? "فعال" : "غیرفعال"}</span>
                  <div className="actions"><button className="btn secondary sm" onClick={() => {
                    const next = [...agentsList]; next[i].active = !next[i].active; setAgentsList(next);
                  }}>تغییر وضعیت</button></div>
                </div>
              ))}
            </div>
          )}

          {page === "content" && (
            <div className="grid two">
              {contentsList.map((c, i) => (
                <div className="card" key={i}>
                  <h3>{c.title}</h3><small className="muted">{c.source} · {c.status}</small>
                  <p>{c.body}</p>
                  {c.status !== "منتشرشده" && <button className="btn secondary sm" onClick={() => {
                    const next = [...contentsList]; next[i].status = "منتشرشده"; setContentsList(next);
                  }}>انتشار</button>}
                </div>
              ))}
            </div>
          )}

          {page === "settings" && (
            <div className="grid two">
              <div className="card">
                <h2>اتصال به سرور مرکزی (FastAPI + PostgreSQL)</h2>
                <p className="muted">آدرس API را وارد کنید تا ورود/ثبت‌نام و همگام‌سازی سروری فعال شود.</p>
                <input style={{ width: "100%", padding: 9, borderRadius: 9, border: "1px solid var(--line)", marginBottom: 10 }} value={apiBaseSetting} onChange={(e) => setApiBaseSetting(e.target.value)} placeholder="مثلاً https://api.piraneh.ir" />
                <form onSubmit={handleAuth}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    <button type="button" className={`btn sm ${authMode === "login" ? "" : "secondary"}`} onClick={() => setAuthMode("login")}>ورود</button>
                    <button type="button" className={`btn sm ${authMode === "register" ? "" : "secondary"}`} onClick={() => setAuthMode("register")}>ثبت‌نام</button>
                  </div>
                  {authMode === "register" && <input style={{ width: "100%", padding: 8, borderRadius: 9, border: "1px solid var(--line)", marginBottom: 8 }} placeholder="نام و نام خانوادگی" value={authName} onChange={(e) => setAuthName(e.target.value)} />}
                  <input style={{ width: "100%", padding: 8, borderRadius: 9, border: "1px solid var(--line)", marginBottom: 8 }} placeholder="ایمیل" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
                  <input type="password" style={{ width: "100%", padding: 8, borderRadius: 9, border: "1px solid var(--line)", marginBottom: 10 }} placeholder="گذرواژه (حداقل ۸ کاراکتر)" value={authPass} onChange={(e) => setAuthPass(e.target.value)} />
                  <button className="btn sm" type="submit">{authMode === "login" ? "ورود به سرور" : "ثبت حساب"}</button>
                </form>
              </div>
              <div className="card">
                <h2>وضعیت استقرار و انتشار</h2>
                <p className="muted">بسته کامل شامل Docker Compose، Caddy (SSL/HTTPS خودکار)، PostgreSQL، FastAPI و Next.js برای انتشار روی سرور آماده است.</p>
                <span className="tag">{token ? "توکن فعال ذخیره شده است" : "آماده اتصال به سرور"}</span>
              </div>
            </div>
          )}
        </div>
      </main>

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
