import Grammarino from "../games/writing/grammar/page";
import ActivityRewardButton from "../components/activity-reward-button";

export default function GrammarPage() {
  const root = "/english-learning-project";
  return (
    <>
      <section
        style={{
          padding: "22px clamp(16px,4vw,40px)",
          background: "linear-gradient(160deg,#fff,#f8f6ff)",
          borderBottom: "1px solid #eceafd",
        }}
      >
        <a
          href={root + "/grammar/learn/"}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "16px 18px",
            borderRadius: "16px",
            background: "linear-gradient(135deg,#efe9ff,#fff)",
            border: "1px solid #ddd3ff",
            color: "#4a3ac8",
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          <span style={{ fontSize: 26 }}>📈</span>
          <span>
            <span style={{ display: "block", fontSize: 14 }}>
              آموزش گرامر مرحله‌به‌مرحله (مبتدی تا پیشرفته)
            </span>
            <span style={{ display: "block", fontSize: 11, color: "#83819a", fontWeight: 400 }}>
              یادگیری عمومی انگلیسی بدون کتاب درسی — شروع کن
            </span>
          </span>
          <span style={{ marginRight: "auto", fontSize: 18 }}>←</span>
        </a>
      </section>
      <Grammarino />
      <ActivityRewardButton type="grammar_completed" activityId="grammar-practice" label="تمرین گرامر را انجام دادم؛ دریافت ۱۰ سکه" />
    </>
  );
}
