"use client";

import { useEffect, useState } from "react";

type GuideStep = {
  title: string;
  description: string;
  icon?: string;
  href?: string;
  tip?: string;
};

const studentSteps: GuideStep[] = [
  {
    title: "صفحهٔ اصلی و مسیر یادگیری",
    icon: "🏠",
    href: "/english-learning-project/",
    description:
      "صفحهٔ اصلی نقطهٔ شروع توست. از کارت‌ها و منوی بالای سایت می‌توانی بخش موردنظرت را پیدا کنی. هر کارت تو را به یک قسمت از یادگیری زبان می‌برد.",
    tip: "اگر نمی‌دانی از کجا شروع کنی، ابتدا واژگان و سپس گرامر را تمرین کن.",
  },
  {
    title: "واژگان انگلیسی",
    icon: "📚",
    href: "/english-learning-project/vocabulary/",
    description:
      "در این بخش واژه‌های انگلیسی را یاد می‌گیری. واژه را بخوان، معنی آن را بررسی کن و تلاش کن آن را در یک جمله به کار ببری.",
    tip: "هر روز چند واژه را مرور کن و فقط به حفظ معنی فارسی اکتفا نکن.",
  },
  {
    title: "گرامر کاربردی",
    icon: "✏️",
    href: "/english-learning-project/grammar/",
    description:
      "این قسمت برای یادگیری قواعد زبان انگلیسی است. درس را بخوان، مثال‌ها را بررسی کن و تمرین‌ها را انجام بده تا بتوانی قاعده را در جمله به کار ببری.",
    tip: "برای هر قاعده، خودت یک جملهٔ انگلیسی بساز.",
  },
  {
    title: "مهارت شنیداری",
    icon: "🎧",
    href: "/english-learning-project/listening/",
    description:
      "در این بخش برای تقویت درک شنیداری تمرین می‌کنی. به فایل یا محتوای صوتی گوش بده و تلاش کن موضوع و کلمات مهم را تشخیص بدهی.",
    tip: "بار اول برای فهم موضوع کلی گوش بده؛ بار دوم روی کلمات ناآشنا تمرکز کن.",
  },
  {
    title: "مکالمه انگلیسی",
    icon: "💬",
    href: "/english-learning-project/conversation/",
    description:
      "این قسمت برای تمرین مکالمه و جمله‌سازی است. موضوع مکالمه را دنبال کن و تلاش کن پاسخ‌ها را با جمله‌های کامل انگلیسی بیان کنی.",
    tip: "اشتباه کردن بخشی از یادگیری مکالمه است؛ مهم این است که تمرین را ادامه بدهی.",
  },
  {
    title: "درک مطلب",
    icon: "📖",
    href: "/english-learning-project/reading-comprehension/",
    description:
      "در این بخش متن‌های انگلیسی را می‌خوانی و با سؤال‌ها میزان درک خودت را می‌سنجی. ابتدا متن را بخوان و بعد به سؤال‌ها پاسخ بده.",
    tip: "برای پیدا کردن پاسخ، به معنی جمله و متن اطراف آن توجه کن.",
  },
  {
    title: "مهارت نوشتن",
    icon: "✍️",
    href: "/english-learning-project/writing/",
    description:
      "این قسمت به تو کمک می‌کند نوشتن انگلیسی را تمرین کنی. با جمله‌های کوتاه شروع کن و کم‌کم نوشته‌های طولانی‌تر بساز.",
    tip: "پس از نوشتن، املای کلمات، ترتیب جمله و زمان فعل را بررسی کن.",
  },
  {
    title: "آزمون‌های دست‌گرمی",
    icon: "📝",
    href: "/english-learning-project/warmup-tests/",
    description:
      "این آزمون‌ها برای مرور و سنجش یادگیری هستند. موضوع آزمون را انتخاب کن، سؤال‌ها را پاسخ بده و نتیجه را برای شناخت نقاط قوت و ضعف خودت بررسی کن.",
    tip: "اگر پاسخ اشتباه بود، موضوع مربوط به آن را دوباره مرور کن.",
  },
  {
    title: "بازی تعاملی",
    icon: "🎮",
    href: "/english-learning-project/games/",
    description:
      "در بازی‌های تعاملی با انجام چالش‌ها و فعالیت‌های سرگرم‌کننده زبان تمرین می‌کنی. بازی را انتخاب کن و دستورالعمل داخل آن را دنبال کن.",
    tip: "هدف فقط تمام کردن بازی نیست؛ تلاش کن واژه‌ها و قواعد را هم یاد بگیری.",
  },
  {
    title: "بازی گرافیکی",
    icon: "🕹️",
    href: "/english-learning-project/gamsgrafic/",
    description:
      "این کارت تو را به بازی گرافیکی مستقل سایت می‌برد. وارد بازی شو و راهنمای داخل بازی را دنبال کن تا با کنترل‌ها و هدف آن آشنا شوی.",
    tip: "اگر با موبایل بازی می‌کنی، در صورت نیاز گوشی را افقی نگه دار.",
  },
  {
    title: "کلاس آنلاین",
    icon: "🎥",
    href: "/english-learning-project/classroom/",
    description:
      "از این بخش برای ساخت یا ورود به کلاس آنلاین استفاده می‌شود. برای حضور در کلاس، اطلاعات ورود را از معلم دریافت کن و پیش از شروع کلاس میکروفون و اینترنتت را بررسی کن.",
    tip: "برای ورود به کلاس، از لینک یا اطلاعاتی استفاده کن که معلم در اختیارت گذاشته است.",
  },
  {
    title: "آزمون‌ها و تمرین‌های صفحهٔ اصلی",
    icon: "📋",
    href: "#exams",
    description:
      "با رفتن به بخش آزمون‌ها می‌توانی قسمت‌های مربوط به آزمون و تمرین را پیدا کنی. دستورالعمل هر آزمون را بخوان و پاسخ‌ها را با دقت ثبت کن.",
    tip: "پیش از شروع آزمون، زمان و تعداد سؤال‌ها را بررسی کن.",
  },
];

const teacherSteps: GuideStep[] = [
  {
    title: "ورود به بخش معلم",
    description:
      "از صفحهٔ اصلی وارد بخش «ساخت یا ورود به کلاس آنلاین» شو. برای ورود به محیط معلم، اطلاعات دسترسی معلم را وارد کن. این اطلاعات را در اختیار دانش‌آموزان قرار نده.",
  },
  {
    title: "ساخت آزمون یا تکلیف",
    description:
      "در بخش آزمون معلم، آزمون جدید بساز و پایه، درس یا موضوع و عنوان مناسب را مشخص کن. موضوع را دقیق انتخاب کن تا دانش‌آموز بداند باید چه چیزی را مطالعه کند.",
  },
  {
    title: "تنظیم سؤال‌ها و زمان",
    description:
      "سؤال‌ها را اضافه کن، نوع پاسخ را مشخص کن و در صورت نیاز زمان و امتیاز هر سؤال را تنظیم کن. پیش از انتشار، آزمون را مرور کن تا سؤال‌ها و پاسخ‌های صحیح درست باشند.",
  },
  {
    title: "دادن تکلیف به دانش‌آموزان",
    description:
      "پس از ساخت آزمون، لینک اشتراک‌گذاری آن را کپی کن و از طریق کانال ارتباطی کلاس برای دانش‌آموزان بفرست. همراه لینک، پایه، موضوع، مهلت و توضیح کوتاه تکلیف را اعلام کن.",
  },
  {
    title: "بررسی نتیجه‌ها",
    description:
      "پس از پاسخ‌دادن دانش‌آموزان، به بخش نتایج آزمون برو. نتیجه‌ها را بررسی کن و در صورت وجود پاسخ تشریحی، پاسخ هر دانش‌آموز را جداگانه ببین و بازخورد آموزشی بده.",
  },
  {
    title: "برگزاری کلاس آنلاین",
    description:
      "برای تدریس زنده از بخش کلاس آنلاین استفاده کن. لینک و زمان کلاس را به دانش‌آموزان اعلام کن و پیش از شروع، صدا و تصویر را بررسی کن. قوانین استفاده از میکروفون و مشارکت را در ابتدای کلاس توضیح بده.",
  },
];

export default function LinguaProGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [welcome, setWelcome] = useState(true);
  const [mode, setMode] = useState<"student" | "teacher">("student");
  const [step, setStep] = useState(0);

  useEffect(() => {
    const completed = window.localStorage.getItem("linguapro-guide-completed");
    if (!completed) {
      setIsOpen(true);
      setWelcome(true);
    }
  }, []);

  const steps = mode === "student" ? studentSteps : teacherSteps;
  const current = steps[step];

  function openGuide(nextMode: "student" | "teacher") {
    setMode(nextMode);
    setStep(0);
    setWelcome(false);
    setIsOpen(true);
  }

  function finishGuide() {
    setIsOpen(false);
    window.localStorage.setItem("linguapro-guide-completed", "true");
  }

  return (
    <>
      <button
        type="button"
        className="lp-guide-reopen"
        onClick={() => openGuide("student")}
      >
        راهنمای سایت
      </button>

      {isOpen && welcome && (
        <div className="lp-guide-overlay" role="dialog" aria-modal="true" dir="rtl">
          <section className="lp-guide-card">
            <div className="lp-guide-icon">📘</div>
            <p className="lp-guide-eyebrow">به LinguaPro خوش آمدی</p>
            <h2>آماده‌ای با بخش‌های سایت آشنا شوی؟</h2>
            <p className="lp-guide-description">
              در این راهنمای مرحله‌ای یاد می‌گیری هر بخش کجاست، چه کاربردی دارد
              و چطور از آن استفاده کنی.
            </p>
            <div className="lp-guide-actions">
              <button
                type="button"
                className="lp-guide-primary"
                onClick={() => openGuide("student")}
              >
                می‌خوام ببینم
              </button>
              <button
                type="button"
                className="lp-guide-secondary"
                onClick={() => openGuide("teacher")}
              >
                راهنمای معلم
              </button>
            </div>
          </section>
        </div>
      )}

      {isOpen && !welcome && (
        <div className="lp-guide-overlay" role="dialog" aria-modal="true" dir="rtl">
          <section className="lp-guide-card">
            <div className="lp-guide-top">
              <span>{mode === "student" ? "راهنمای دانش‌آموز" : "راهنمای معلم"}</span>
              <button
                type="button"
                className="lp-guide-close"
                onClick={finishGuide}
                aria-label="بستن راهنما"
              >
                ×
              </button>
            </div>

            <div className="lp-guide-progress">
              {steps.map((item, index) => (
                <span key={item.title} className={index <= step ? "active" : ""} />
              ))}
            </div>

            <div className="lp-guide-icon">
              {mode === "student" ? current.icon : "👩‍🏫"}
            </div>
            <p className="lp-guide-eyebrow">
              مرحلهٔ {step + 1} از {steps.length}
            </p>
            <h2>{current.title}</h2>
            <p className="lp-guide-description">{current.description}</p>

            {current.tip && (
              <div className="lp-guide-tip">
                <strong>نکته:</strong> {current.tip}
              </div>
            )}

            <div className="lp-guide-actions">
              {step > 0 && (
                <button
                  type="button"
                  className="lp-guide-secondary"
                  onClick={() => setStep((value) => Math.max(0, value - 1))}
                >
                  قبلی
                </button>
              )}

              {step < steps.length - 1 ? (
                <button
                  type="button"
                  className="lp-guide-primary"
                  onClick={() => setStep((value) => value + 1)}
                >
                  مرحلهٔ بعد
                </button>
              ) : (
                <>
                  {mode === "student" && (
                    <button
                      type="button"
                      className="lp-guide-secondary"
                      onClick={() => openGuide("teacher")}
                    >
                      راهنمای معلم
                    </button>
                  )}
                  <button
                    type="button"
                    className="lp-guide-primary"
                    onClick={finishGuide}
                  >
                    یاد گرفتم
                  </button>
                </>
              )}
            </div>

            {mode === "student" && current.href && (
              <a className="lp-guide-visit" href={current.href}>
                رفتن به این بخش
              </a>
            )}
          </section>
        </div>
      )}

      <style>{`
        .lp-guide-reopen {
          position: fixed;
          bottom: 18px;
          left: 18px;
          z-index: 900;
          border: 0;
          border-radius: 999px;
          padding: 11px 17px;
          background: #4f46e5;
          color: white;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 22px #0002;
        }

        .lp-guide-overlay {
          position: fixed;
          inset: 0;
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(15, 23, 42, 0.66);
          backdrop-filter: blur(5px);
        }

        .lp-guide-card {
          width: min(100%, 510px);
          max-height: 90vh;
          overflow-y: auto;
          padding: 26px;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          background: #fff;
          color: #0f172a;
          box-shadow: 0 25px 80px #0003;
          text-align: center;
          font-family: Tahoma, Arial, sans-serif;
        }

        .lp-guide-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #64748b;
          font-size: 13px;
        }

        .lp-guide-close {
          border: 0;
          background: transparent;
          color: #64748b;
          font-size: 28px;
          cursor: pointer;
        }

        .lp-guide-progress {
          display: flex;
          gap: 5px;
          margin: 14px 0 22px;
        }

        .lp-guide-progress span {
          flex: 1;
          height: 5px;
          border-radius: 99px;
          background: #e2e8f0;
        }

        .lp-guide-progress span.active {
          background: #4f46e5;
        }

        .lp-guide-icon {
          margin: 8px 0 12px;
          font-size: 40px;
        }

        .lp-guide-eyebrow {
          margin: 0 0 9px;
          color: #6366f1;
          font-size: 13px;
          font-weight: 700;
        }

        .lp-guide-card h2 {
          margin: 0 0 12px;
          font-size: 22px;
          line-height: 1.7;
        }

        .lp-guide-description {
          margin: 0;
          color: #475569;
          font-size: 14px;
          line-height: 2.1;
        }

        .lp-guide-tip {
          margin-top: 15px;
          padding: 12px 14px;
          border-radius: 12px;
          background: #eef2ff;
          color: #3730a3;
          font-size: 13px;
          line-height: 1.9;
          text-align: right;
        }

        .lp-guide-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 22px;
        }

        .lp-guide-actions button {
          flex: 1;
          min-height: 44px;
          padding: 10px 14px;
          border: 0;
          border-radius: 12px;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }

        .lp-guide-primary {
          background: #4f46e5;
          color: #fff;
        }

        .lp-guide-secondary {
          background: #f1f5f9;
          color: #334155;
        }

        .lp-guide-visit {
          display: inline-block;
          margin-top: 15px;
          color: #4f46e5;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }

        @media (max-width: 480px) {
          .lp-guide-card {
            padding: 21px 17px;
          }

          .lp-guide-card h2 {
            font-size: 19px;
          }
        }
      `}</style>
    </>
  );
}

