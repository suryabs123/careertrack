"use client";

import {
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  BrainCircuit,
  Code2,
  Calculator,
  Users,
  Clock,
  Trophy,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  History,
  Target,
  Award,
  BookOpen,
  Play,
  BarChart3,
} from "lucide-react";

// QUESTION BANK

const questionBank = [
  // TECHNICAL - EASY

  {
    category: "Technical",
    difficulty: "Easy",
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Markup Language",
      "High Text Machine Language",
      "Hyper Transfer Main Language",
      "Hybrid Text Management Language",
    ],
    answer: 0,
    explanation:
      "HTML stands for HyperText Markup Language. It defines the structure of webpages.",
  },

  {
    category: "Technical",
    difficulty: "Easy",
    question: "Which language is used to style webpages?",
    options: ["Python", "CSS", "SQL", "Java"],
    answer: 1,
    explanation:
      "CSS controls colours, layouts, fonts and other visual properties.",
  },

  {
    category: "Technical",
    difficulty: "Easy",
    question: "Which of these is a JavaScript library?",
    options: [
      "PostgreSQL",
      "MySQL",
      "React",
      "Linux",
    ],
    answer: 2,
    explanation:
      "React is a JavaScript library used to build component-based user interfaces.",
  },

  {
    category: "Technical",
    difficulty: "Easy",
    question: "Which SQL command retrieves records?",
    options: ["DELETE", "UPDATE", "INSERT", "SELECT"],
    answer: 3,
    explanation:
      "SELECT retrieves records from database tables.",
  },

  {
    category: "Technical",
    difficulty: "Easy",
    question: "Which one is a component-based UI library?",
    options: ["React", "PostgreSQL", "Git", "Docker"],
    answer: 0,
    explanation:
      "React allows developers to build reusable interface components.",
  },

  // TECHNICAL - MEDIUM

  {
    category: "Technical",
    difficulty: "Medium",
    question: "Which React Hook manages component state?",
    options: [
      "useRouter",
      "useState",
      "usePathname",
      "useContextMenu",
    ],
    answer: 1,
    explanation:
      "useState stores and updates values inside React components.",
  },

  {
    category: "Technical",
    difficulty: "Medium",
    question: "Which database does Supabase use?",
    options: [
      "MongoDB",
      "Oracle",
      "PostgreSQL",
      "Cassandra",
    ],
    answer: 2,
    explanation:
      "Supabase provides a PostgreSQL relational database.",
  },

  {
    category: "Technical",
    difficulty: "Medium",
    question: "Which HTTP method is commonly used to submit new data?",
    options: ["GET", "POST", "HEAD", "OPTIONS"],
    answer: 1,
    explanation:
      "POST is commonly used to send data to a server for processing or creation.",
  },

  {
    category: "Technical",
    difficulty: "Medium",
    question: "What does API stand for?",
    options: [
      "Application Programming Interface",
      "Advanced Program Integration",
      "Application Process Input",
      "Automated Platform Interface",
    ],
    answer: 0,
    explanation:
      "An API defines how software components communicate.",
  },

  {
    category: "Technical",
    difficulty: "Medium",
    question: "What is the purpose of a foreign key?",
    options: [
      "Encrypt records",
      "Remove duplicate files",
      "Create a webpage",
      "Establish relationships between tables",
    ],
    answer: 3,
    explanation:
      "Foreign keys enforce relationships between records in database tables.",
  },

  // TECHNICAL - HARD

  {
    category: "Technical",
    difficulty: "Hard",
    question: "What is the search complexity of binary search on a sorted array?",
    options: ["O(n)", "O(n²)", "O(log n)", "O(n log n)"],
    answer: 2,
    explanation:
      "Binary search repeatedly halves the search space.",
  },

  {
    category: "Technical",
    difficulty: "Hard",
    question: "Which SQL operation returns only matching rows from both tables?",
    options: [
      "LEFT JOIN",
      "INNER JOIN",
      "FULL OUTER JOIN",
      "CROSS JOIN",
    ],
    answer: 1,
    explanation:
      "INNER JOIN returns rows satisfying the join condition in both tables.",
  },

  {
    category: "Technical",
    difficulty: "Hard",
    question: "What does the A in ACID represent?",
    options: [
      "Atomicity",
      "Authentication",
      "Availability",
      "Automation",
    ],
    answer: 0,
    explanation:
      "Atomicity ensures all operations in a transaction succeed together or are rolled back.",
  },

  {
    category: "Technical",
    difficulty: "Hard",
    question: "Which data structure is commonly used for breadth-first search?",
    options: ["Stack", "Heap", "Queue", "Tree"],
    answer: 2,
    explanation:
      "Breadth-first search uses a FIFO queue to visit nodes level by level.",
  },

  {
    category: "Technical",
    difficulty: "Hard",
    question: "What does Promise.all do when one input promise rejects?",
    options: [
      "Returns an empty array",
      "Automatically retries",
      "Ignores the rejection",
      "Rejects with the first rejection reason",
    ],
    answer: 3,
    explanation:
      "Promise.all rejects when an input promise rejects. Other operations are not automatically cancelled.",
  },

  // APTITUDE - EASY

  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "What is 20% of 500?",
    options: ["50", "100", "150", "200"],
    answer: 1,
    explanation: "500 × 20 / 100 = 100.",
  },

  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "Find the next number: 2, 4, 6, 8, ?",
    options: ["9", "12", "10", "14"],
    answer: 2,
    explanation: "Each number increases by 2.",
  },

  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "What is the average of 10, 20 and 30?",
    options: ["20", "25", "15", "30"],
    answer: 0,
    explanation: "(10 + 20 + 30) / 3 = 20.",
  },

  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "What is the square root of 144?",
    options: ["10", "11", "14", "12"],
    answer: 3,
    explanation: "12 × 12 = 144.",
  },

  {
    category: "Aptitude",
    difficulty: "Easy",
    question: "A book costs ₹80. What is the cost of five books?",
    options: ["₹350", "₹400", "₹450", "₹500"],
    answer: 1,
    explanation: "80 × 5 = ₹400.",
  },

  // APTITUDE - MEDIUM

  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "A vehicle travels 240 km in 4 hours. Find its average speed.",
    options: [
      "40 km/h",
      "50 km/h",
      "60 km/h",
      "80 km/h",
    ],
    answer: 2,
    explanation: "Speed = Distance / Time = 240 / 4 = 60 km/h.",
  },

  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "Find the next number: 3, 9, 27, 81, ?",
    options: ["243", "162", "324", "180"],
    answer: 0,
    explanation: "Each number is multiplied by 3.",
  },

  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "A product costs ₹1000 and has a 15% discount. Find the selling price.",
    options: ["₹750", "₹800", "₹900", "₹850"],
    answer: 3,
    explanation: "1000 - 150 = ₹850.",
  },

  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "The ratio of two numbers is 2:3. Their sum is 50. Find the smaller number.",
    options: ["10", "20", "25", "30"],
    answer: 1,
    explanation: "50 × 2 / 5 = 20.",
  },

  {
    category: "Aptitude",
    difficulty: "Medium",
    question: "Find simple interest on ₹5000 at 10% per year for 2 years.",
    options: ["₹500", "₹750", "₹1000", "₹1500"],
    answer: 2,
    explanation: "Simple interest = 5000 × 10 × 2 / 100 = ₹1000.",
  },

  // APTITUDE - HARD

  {
    category: "Aptitude",
    difficulty: "Hard",
    question: "A completes work in 10 days and B in 15 days. How many days together?",
    options: ["5", "6", "7", "8"],
    answer: 1,
    explanation: "Combined rate = 1/10 + 1/15 = 1/6. They take 6 days.",
  },

  {
    category: "Aptitude",
    difficulty: "Hard",
    question: "What is the probability of getting two heads in two fair coin tosses?",
    options: ["1/4", "1/2", "3/4", "1"],
    answer: 0,
    explanation: "There are four equally likely outcomes. Only HH has two heads.",
  },

  {
    category: "Aptitude",
    difficulty: "Hard",
    question: "How many arrangements are possible using four distinct letters once each?",
    options: ["12", "16", "24", "32"],
    answer: 2,
    explanation: "4! = 4 × 3 × 2 × 1 = 24.",
  },

  {
    category: "Aptitude",
    difficulty: "Hard",
    question: "A value increases by 20% and then decreases by 20%. What is the net change?",
    options: [
      "No change",
      "4% increase",
      "2% decrease",
      "4% decrease",
    ],
    answer: 3,
    explanation: "100 becomes 120 and then 96. The net decrease is 4%.",
  },

  {
    category: "Aptitude",
    difficulty: "Hard",
    question: "Find the next number: 1, 4, 9, 16, 25, ?",
    options: ["30", "36", "42", "49"],
    answer: 1,
    explanation: "These are consecutive squares. 6 squared is 36.",
  },
];

// HR INTERVIEW QUESTIONS

const hrQuestions = [
  {
    question: "Tell me about yourself.",
    answer:
      "Introduce your education, technical skills, project experience and career interests. Keep your answer relevant to the role.",
  },

  {
    question: "What are your strengths?",
    answer:
      "Describe strengths such as problem-solving, adaptability and teamwork. Support your answer with a genuine example.",
  },

  {
    question: "What is your weakness?",
    answer:
      "Identify a real area for improvement and describe the steps you are taking to improve it.",
  },

  {
    question: "Why should we hire you?",
    answer:
      "Explain how your relevant abilities, willingness to learn and practical experience match the job requirements.",
  },

  {
    question: "Explain your project.",
    answer:
      "Describe the problem statement, objectives, technologies, your actual contribution, challenges and results.",
  },

  {
    question: "Where do you see yourself in five years?",
    answer:
      "Describe realistic professional goals, technical growth and responsibilities you hope to take on.",
  },

  {
    question: "How do you handle pressure?",
    answer:
      "Explain how you prioritize tasks, break problems into smaller steps and communicate difficulties.",
  },

  {
    question: "Describe a challenge you have faced.",
    answer:
      "Use the STAR method to explain the Situation, Task, Action and Result.",
  },

  {
    question: "How do you work in a team?",
    answer:
      "Discuss communication, sharing responsibilities, reviewing work and respecting different opinions.",
  },

  {
    question: "Do you have any questions for us?",
    answer:
      "Ask about team responsibilities, technical learning opportunities and expectations for the role.",
  },
];

const categories = [
  {
    name: "Technical",
    icon: Code2,
    description:
      "Programming, databases, React and computer science.",
    bg: "bg-indigo-100",
    color: "text-indigo-600",
    count: "15 Questions",
  },
  {
    name: "Aptitude",
    icon: Calculator,
    description:
      "Quantitative aptitude and logical reasoning.",
    bg: "bg-purple-100",
    color: "text-purple-600",
    count: "15 Questions",
  },
  {
    name: "HR",
    icon: Users,
    description:
      "Communication and behavioural interview preparation.",
    bg: "bg-emerald-100",
    color: "text-emerald-600",
    count: "10 Questions",
  },
];

export default function InterviewPrepPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] =
    useState("Technical");

  const [difficulty, setDifficulty] =
    useState("Easy");

  const [screen, setScreen] = useState("home");

  const [questions, setQuestions] = useState([]);

  const [current, setCurrent] = useState(0);

  const [answers, setAnswers] = useState({});

  const [timeLeft, setTimeLeft] = useState(300);

  const [result, setResult] = useState(null);

  const [history, setHistory] = useState([]);

  const [openHR, setOpenHR] = useState(null);

  const [error, setError] = useState("");

  const deadline = useRef(0);

  const submitted = useRef(false);

  // AUTHENTICATION

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const supabase = createClient();

        const { data, error } =
          await supabase.auth.getUser();

        if (error || !data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUser(data.user);

        const saved = localStorage.getItem(
          `careertrack-tests-${data.user.id}`
        );

        if (saved) {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            setHistory(parsed);
          }
        }

      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [router]);

  // START TEST

  function startTest() {
    if (category === "HR") {
      setOpenHR(null);
      setScreen("hr");
      return;
    }

    const selected = questionBank.filter(
      (q) =>
        q.category === category &&
        q.difficulty === difficulty
    );

    // Shuffle questions

    const shuffled = [...selected];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] =
        [shuffled[j], shuffled[i]];
    }

    submitted.current = false;

    setQuestions(shuffled);
    setAnswers({});
    setCurrent(0);

    const duration = 300;

    setTimeLeft(duration);

    deadline.current =
      Date.now() + duration * 1000;

    setResult(null);
    setError("");
    setScreen("test");
  }

  // AUTOMATIC SCORING

  const submitTest = useCallback(() => {
    if (
      submitted.current ||
      !user ||
      questions.length === 0
    ) {
      return;
    }

    submitted.current = true;

    const correct = questions.filter(
      (q, index) => answers[index] === q.answer
    ).length;

    const attempted = Object.keys(answers).length;

    const incorrect = attempted - correct;

    const unanswered =
      questions.length - attempted;

    const percentage = Math.round(
      (correct / questions.length) * 100
    );

    const performance =
      percentage >= 80
        ? "Excellent"
        : percentage >= 60
        ? "Good"
        : percentage >= 40
        ? "Needs Practice"
        : "Keep Learning";

    const testResult = {
      category,
      difficulty,
      correct,
      incorrect,
      unanswered,
      percentage,
      performance,
      total: questions.length,
      date: new Date().toLocaleString("en-IN"),
    };

    setResult(testResult);

    const updatedHistory = [
      testResult,
      ...history,
    ].slice(0, 10);

    setHistory(updatedHistory);

    try {
      localStorage.setItem(
        `careertrack-tests-${user.id}`,
        JSON.stringify(updatedHistory)
      );
    } catch {
      setError(
        "Results calculated, but history could not be saved."
      );
    }

    setScreen("result");

  }, [
    answers,
    questions,
    category,
    difficulty,
    history,
    user,
  ]);

  // COUNTDOWN TIMER

  useEffect(() => {
    if (screen !== "test") return;

    function updateTimer() {
      const remaining = Math.max(
        0,
        Math.ceil(
          (deadline.current - Date.now()) / 1000
        )
      );

      setTimeLeft(remaining);

      if (remaining === 0) {
        submitTest();
      }
    }

    const timer = setInterval(updateTimer, 250);

    return () => clearInterval(timer);

  }, [screen, submitTest]);

  function chooseAnswer(index) {
    if (Date.now() >= deadline.current) {
      submitTest();
      return;
    }

    setAnswers((previous) => ({
      ...previous,
      [current]: index,
    }));
  }

  function exitTest() {
    const confirmed = window.confirm(
      "Exit this test? Your current answers will be lost."
    );

    if (confirmed) {
      setScreen("home");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

      </main>
    );
  }

  if (!user) {
    return (
      <p className="p-10 text-slate-600">
        {error || "Redirecting to login..."}
      </p>
    );
  }

  const question = questions[current];

  const minutes = Math.floor(timeLeft / 60);

  const seconds = timeLeft % 60;

  const averageScore = history.length
    ? Math.round(
        history.reduce(
          (sum, test) => sum + test.percentage,
          0
        ) / history.length
      )
    : 0;

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="pt-20 lg:ml-72 lg:pt-0">

        <header className="border-b border-slate-200 bg-white px-8 py-6">

          <h1 className="text-2xl font-extrabold">
            Interview Practice
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Prepare, practise and evaluate your skills.
          </p>

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {error && (
            <p
              role="alert"
              className="mb-6 rounded-xl bg-red-100 p-4 text-red-700"
            >
              {error}
            </p>
          )}

          {/* HOME SCREEN */}

          {screen === "home" && (
            <>

              <section className="flex items-center justify-between gap-5 rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white">

                <div>

                  <p className="text-sm font-bold tracking-widest text-indigo-100 uppercase">
                    Placement Preparation
                  </p>

                  <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                    Prepare for Your Interview
                  </h2>

                  <p className="mt-4 max-w-xl leading-7 text-indigo-100">
                    Test your technical knowledge,
                    improve problem-solving abilities
                    and practise HR interview questions.
                  </p>

                </div>

                <BrainCircuit
                  size={110}
                  strokeWidth={1.3}
                  className="hidden shrink-0 md:block"
                />

              </section>

              {/* PERFORMANCE CARDS */}

              <div className="mt-8 grid gap-5 md:grid-cols-3">

                <div className="rounded-2xl bg-white p-6 shadow-sm">

                  <History
                    size={30}
                    className="text-indigo-600"
                  />

                  <p className="mt-4 text-sm text-slate-500">
                    Recent Tests
                  </p>

                  <h3 className="mt-2 text-4xl font-extrabold">
                    {history.length}
                  </h3>

                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">

                  <BarChart3
                    size={30}
                    className="text-purple-600"
                  />

                  <p className="mt-4 text-sm text-slate-500">
                    Average Score
                  </p>

                  <h3 className="mt-2 text-4xl font-extrabold">
                    {history.length
                      ? `${averageScore}%`
                      : "—"}
                  </h3>

                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">

                  <Trophy
                    size={30}
                    className="text-amber-500"
                  />

                  <p className="mt-4 text-sm text-slate-500">
                    Best Recent Score
                  </p>

                  <h3 className="mt-2 text-4xl font-extrabold">

                    {history.length
                      ? `${Math.max(
                          ...history.map(
                            (test) => test.percentage
                          )
                        )}%`
                      : "—"}

                  </h3>

                </div>

              </div>

              {/* CATEGORY SELECTION */}

              <h2 className="mt-9 text-2xl font-extrabold">
                Choose Interview Category
              </h2>

              <div className="mt-6 grid gap-6 md:grid-cols-3">

                {categories.map((item) => {

                  const Icon = item.icon;

                  return (
                    <button
                      key={item.name}
                      onClick={() =>
                        setCategory(item.name)
                      }
                      aria-pressed={
                        category === item.name
                      }
                      className={`rounded-3xl border-2 bg-white p-7 text-left transition hover:-translate-y-1 hover:shadow-lg ${
                        category === item.name
                          ? "border-indigo-600 shadow-lg"
                          : "border-slate-100"
                      }`}
                    >

                      <div
                        className={`inline-flex rounded-2xl p-4 ${item.bg}`}
                      >

                        <Icon
                          size={32}
                          className={item.color}
                        />

                      </div>

                      <h3 className="mt-5 text-xl font-extrabold">
                        {item.name} Interview
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-slate-500">
                        {item.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between">

                        <span className="text-sm font-bold text-indigo-600">
                          {item.count}
                        </span>

                        {category === item.name && (
                          <CheckCircle2
                            className="text-indigo-600"
                            size={23}
                          />
                        )}

                      </div>

                    </button>
                  );
                })}

              </div>

              {/* DIFFICULTY SELECTION */}

              {category !== "HR" && (

                <section className="mt-8 rounded-3xl bg-white p-7 shadow-sm">

                  <h2 className="text-xl font-bold">
                    Select Difficulty Level
                  </h2>

                  <div className="mt-5 flex flex-wrap gap-4">

                    {["Easy", "Medium", "Hard"].map(
                      (level) => (

                        <button
                          key={level}
                          onClick={() =>
                            setDifficulty(level)
                          }
                          aria-pressed={
                            difficulty === level
                          }
                          className={`rounded-xl px-7 py-3 font-bold transition ${
                            difficulty === level
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-indigo-50"
                          }`}
                        >

                          {level}

                        </button>

                      )
                    )}

                  </div>

                  <div className="mt-6 flex flex-wrap gap-6 text-sm font-semibold text-slate-500">

                    <span className="flex items-center gap-2">
                      <BookOpen size={18} />
                      5 Questions
                    </span>

                    <span className="flex items-center gap-2">
                      <Clock size={18} />
                      5 Minutes
                    </span>

                    <span className="flex items-center gap-2">
                      <Target size={18} />
                      No Negative Marking
                    </span>

                  </div>

                </section>

              )}

              {/* START BUTTON */}

              <button
                onClick={startTest}
                className="mt-7 flex items-center gap-3 rounded-xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-lg transition hover:bg-indigo-700"
              >

                <Play size={20} />

                {category === "HR"
                  ? "Start HR Practice"
                  : "Start Practice Test"}

              </button>

              {/* TEST HISTORY */}

              <section className="mt-9 rounded-3xl bg-white p-7 shadow-sm">

                <h2 className="flex items-center gap-3 text-xl font-extrabold">

                  <History
                    size={25}
                    className="text-indigo-600"
                  />

                  Test History

                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Last 10 assessments saved in this browser.
                </p>

                {history.length === 0 ? (

                  <p className="py-10 text-center text-slate-400">
                    Complete your first practice test
                    to view results.
                  </p>

                ) : (

                  <div className="mt-6 overflow-x-auto">

                    <table className="w-full min-w-[600px] text-left text-sm">

                      <thead className="bg-slate-50">

                        <tr>
                          <th className="p-4">Category</th>
                          <th className="p-4">Difficulty</th>
                          <th className="p-4">Score</th>
                          <th className="p-4">Performance</th>
                          <th className="p-4">Date</th>
                        </tr>

                      </thead>

                      <tbody>

                        {history.map((test, index) => (

                          <tr
                            key={index}
                            className="border-b border-slate-100"
                          >

                            <td className="p-4 font-semibold">
                              {test.category}
                            </td>

                            <td className="p-4">
                              {test.difficulty}
                            </td>

                            <td className="p-4 font-bold text-indigo-600">
                              {test.percentage}%
                            </td>

                            <td className="p-4">
                              {test.performance}
                            </td>

                            <td className="p-4 text-slate-500">
                              {test.date}
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                )}

              </section>

            </>
          )}

          {/* TEST SCREEN */}

          {screen === "test" && question && (

            <section className="rounded-3xl bg-white p-6 shadow-sm md:p-9">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                  <h2 className="text-2xl font-extrabold">
                    {category} Assessment
                  </h2>

                  <p className="mt-2 text-slate-500">
                    Difficulty Level — {difficulty}
                  </p>

                </div>

                <div
                  className={`flex items-center gap-3 rounded-2xl px-6 py-4 text-xl font-extrabold ${
                    timeLeft <= 60
                      ? "bg-red-100 text-red-600"
                      : "bg-indigo-100 text-indigo-600"
                  }`}
                >

                  <Clock size={23} />

                  {String(minutes).padStart(2, "0")}
                  :
                  {String(seconds).padStart(2, "0")}

                </div>

              </div>

              {/* PROGRESS */}

              <div className="mt-8">

                <div className="flex justify-between text-sm font-semibold text-slate-500">

                  <span>
                    Question {current + 1} of{" "}
                    {questions.length}
                  </span>

                  <span>
                    {Object.keys(answers).length} answered
                  </span>

                </div>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${
                        (Object.keys(answers).length /
                          questions.length) *
                        100
                      }%`,
                    }}
                  />

                </div>

              </div>

              {/* QUESTION */}

              <h3 className="mt-9 text-xl leading-8 font-bold md:text-2xl">

                {current + 1}. {question.question}

              </h3>

              {/* ANSWERS */}

              <div className="mt-7 space-y-4">

                {question.options.map(
                  (option, index) => (

                    <button
                      key={index}
                      onClick={() =>
                        chooseAnswer(index)
                      }
                      aria-pressed={
                        answers[current] === index
                      }
                      className={`flex w-full items-center gap-4 rounded-2xl border-2 p-5 text-left transition ${
                        answers[current] === index
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-100 bg-slate-50 hover:border-indigo-200"
                      }`}
                    >

                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${
                          answers[current] === index
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-slate-600"
                        }`}
                      >

                        {String.fromCharCode(65 + index)}

                      </span>

                      <span className="font-semibold">
                        {option}
                      </span>

                    </button>

                  )
                )}

              </div>

              {/* QUESTION NAVIGATION */}

              <div className="mt-8 flex flex-wrap gap-3">

                {questions.map((_, index) => (

                  <button
                    key={index}
                    onClick={() => setCurrent(index)}
                    aria-label={`Question ${index + 1}`}
                    className={`h-11 w-11 rounded-xl font-bold ${
                      current === index
                        ? "bg-indigo-600 text-white"
                        : answers[index] !== undefined
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >

                    {index + 1}

                  </button>

                ))}

              </div>

              {/* CONTROL BUTTONS */}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">

                <button
                  onClick={() => setCurrent(current - 1)}
                  disabled={current === 0}
                  className="flex items-center gap-2 rounded-xl bg-slate-100 px-6 py-3 font-bold disabled:opacity-40"
                >

                  <ArrowLeft size={18} />
                  Previous

                </button>

                <button
                  onClick={exitTest}
                  className="rounded-xl bg-red-50 px-5 py-3 font-bold text-red-600"
                >
                  Exit Test
                </button>

                {current < questions.length - 1 ? (

                  <button
                    onClick={() =>
                      setCurrent(current + 1)
                    }
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
                  >

                    Next
                    <ArrowRight size={18} />

                  </button>

                ) : (

                  <button
                    onClick={submitTest}
                    className="rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white"
                  >
                    Submit Test
                  </button>

                )}

              </div>

            </section>

          )}

          {/* RESULT SCREEN */}

          {screen === "result" && result && (

            <>

              <section className="rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-10 text-center text-white">

                <Award
                  size={70}
                  className="mx-auto"
                />

                <h2 className="mt-5 text-3xl font-extrabold">
                  Assessment Completed
                </h2>

                <p className="mt-6 text-7xl font-extrabold">
                  {result.percentage}%
                </p>

                <p className="mt-5 text-xl font-semibold">
                  {result.performance}
                </p>

                <p className="mt-3 text-indigo-100">
                  {result.correct} out of {result.total} correct
                </p>

              </section>

              <div className="mt-7 grid gap-5 sm:grid-cols-3">

                {[
                  {
                    label: "Correct Answers",
                    value: result.correct,
                    color: "text-emerald-600",
                  },
                  {
                    label: "Incorrect Answers",
                    value: result.incorrect,
                    color: "text-red-600",
                  },
                  {
                    label: "Unanswered",
                    value: result.unanswered,
                    color: "text-orange-600",
                  },
                ].map((item) => (

                  <div
                    key={item.label}
                    className="rounded-2xl bg-white p-7 text-center shadow-sm"
                  >

                    <p className="font-semibold text-slate-500">
                      {item.label}
                    </p>

                    <h3
                      className={`mt-3 text-4xl font-extrabold ${item.color}`}
                    >
                      {item.value}
                    </h3>

                  </div>

                ))}

              </div>

              <div className="mt-7 flex flex-wrap gap-4">

                <button
                  onClick={startTest}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white"
                >

                  <RotateCcw size={19} />
                  Retake Test

                </button>

                <button
                  onClick={() => setScreen("home")}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-4 font-bold"
                >
                  Back to Practice
                </button>

              </div>

              {/* ANSWER REVIEW */}

              <section className="mt-8">

                <h2 className="text-2xl font-extrabold">
                  Answer Review
                </h2>

                <div className="mt-6 space-y-5">

                  {questions.map((q, index) => {

                    const correct =
                      answers[index] === q.answer;

                    return (

                      <div
                        key={index}
                        className="rounded-3xl bg-white p-7 shadow-sm"
                      >

                        <div className="flex items-start gap-3">

                          {correct ? (

                            <CheckCircle2
                              size={24}
                              className="shrink-0 text-emerald-600"
                            />

                          ) : (

                            <XCircle
                              size={24}
                              className="shrink-0 text-red-500"
                            />

                          )}

                          <h3 className="font-bold">

                            {index + 1}. {q.question}

                          </h3>

                        </div>

                        <p
                          className={`mt-5 text-sm font-semibold ${
                            correct
                              ? "text-emerald-700"
                              : "text-red-600"
                          }`}
                        >

                          Your Answer —{" "}

                          {answers[index] !== undefined
                            ? q.options[answers[index]]
                            : "Not attempted"}

                        </p>

                        <p className="mt-3 text-sm font-semibold text-emerald-700">

                          Correct Answer —{" "}
                          {q.options[q.answer]}

                        </p>

                        <div className="mt-5 rounded-xl bg-indigo-50 p-5">

                          <h4 className="font-bold text-indigo-700">
                            Explanation
                          </h4>

                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {q.explanation}
                          </p>

                        </div>

                      </div>

                    );
                  })}

                </div>

              </section>

            </>

          )}

          {/* HR PRACTICE */}

          {screen === "hr" && (

            <section>

              <div className="rounded-3xl bg-linear-to-r from-emerald-600 to-teal-600 p-8 text-white">

                <Users size={55} />

                <h2 className="mt-5 text-3xl font-extrabold">
                  HR Interview Preparation
                </h2>

                <p className="mt-3 text-emerald-100">
                  Practise answering each question aloud
                  before revealing the suggested approach.
                </p>

              </div>

              <div className="mt-7 space-y-5">

                {hrQuestions.map((item, index) => (

                  <article
                    key={index}
                    className="rounded-3xl bg-white p-7 shadow-sm"
                  >

                    <h3 className="text-lg font-bold">

                      {index + 1}. {item.question}

                    </h3>

                    <button
                      onClick={() =>
                        setOpenHR(
                          openHR === index ? null : index
                        )
                      }
                      aria-expanded={openHR === index}
                      className="mt-5 rounded-xl bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-600"
                    >

                      {openHR === index
                        ? "Hide Guidance"
                        : "Show Answer Guidance"}

                    </button>

                    {openHR === index && (

                      <div className="mt-5 rounded-2xl bg-emerald-50 p-5">

                        <p className="leading-7 text-emerald-800">
                          {item.answer}
                        </p>

                      </div>

                    )}

                  </article>

                ))}

              </div>

              <button
                onClick={() => setScreen("home")}
                className="mt-7 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white"
              >
                Back to Practice
              </button>

            </section>

          )}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
            © 2026 CareerTrack. All rights reserved.
          </footer>

        </div>

      </main>

    </div>
  );
}