import { Routes, Route } from "react-router-dom";
import App from "./App";
import About from "./components/About";
import InfoPage from "./components/InfoPages";
import NotFound from "./components/NotFound";
import { lazyWithPreload } from "./utils/lazyWithPreload";

// Every page except the small static ones downloads on first visit, so a phone
// opening one page does not also download the atlas, the question bank, and the
// guides. index.tsx preloads the current page before the first render.
const BioCalculator = lazyWithPreload(() => import("./tools/BioCalculator/Calculator"));
const GramPositiveRoadmap = lazyWithPreload(() => import("./tools/GramPositiveRoadmap/PositiveRoadmap"));
const GramNegativeRoadmap = lazyWithPreload(() => import("./tools/GramNegativeRoadmap/NegativeRoadmap"));
const ObligateAnaerobeRoadmap = lazyWithPreload(() => import("./tools/ObligateAnaerobeRoadmap/AnaerobeRoadmap"));
const BiochemicalTests = lazyWithPreload(() => import("./tools/BiochemicalTests/BiochemicalTests"));
const UnknownIsolateWorkup = lazyWithPreload(() => import("./tools/UnknownIsolateWorkup/UnknownIsolateWorkup"));
const SpecialPathogensHub = lazyWithPreload(() => import("./tools/SpecialPathogensHub/SpecialPathogensHub"));
const SyndromeDiagnosticPath = lazyWithPreload(() => import("./tools/SyndromeDiagnosticPath/SyndromeDiagnosticPath"));
const DoNotRoutineCulture = lazyWithPreload(() => import("./tools/DoNotRoutineCulture/DoNotRoutineCulture"));
const StudyQuiz = lazyWithPreload(() => import("./tools/StudyQuiz/StudyQuiz"));
const CaseStudySimulator = lazyWithPreload(() => import("./tools/CaseStudySimulator/CaseStudySimulator"));
const Flashcards = lazyWithPreload(() => import("./tools/Flashcards/Flashcards"));
const CertificationStudyPaths = lazyWithPreload(() => import("./tools/CertificationStudyPaths/CertificationStudyPaths"));
const MicroBasics = lazyWithPreload(() => import("./components/Guides/MicroBasics"));
const LabRun = lazyWithPreload(() => import("./components/LabRun/LabRun"));
const LearnHub = lazyWithPreload(() => import("./components/Learn/LearnHub").then((module) => ({ default: module.LearnHub })));
const LearnArticle = lazyWithPreload(() => import("./components/Learn/LearnHub").then((module) => ({ default: module.LearnArticle })));
const VisualAtlas = lazyWithPreload(() => import("./components/VisualAtlas/VisualAtlas"));
const GlobalSearch = lazyWithPreload(() => import("./components/Search/GlobalSearch"));
const AuthPage = lazyWithPreload(() => import("./components/Auth/AuthPage"));
const AccountPage = lazyWithPreload(() => import("./components/Account/AccountPage"));
const ASCPReviewPage = lazyWithPreload(() => import("./components/ASCPReview/ASCPReviewPage"));
const ImageCredits = lazyWithPreload(() => import("./components/ImageCredits/ImageCredits"));
const ProPreview = lazyWithPreload(() => import("./components/Pro/ProPreview"));
const StudyPlan = lazyWithPreload(() => import("./components/StudyPlan"));
const PracticePage = lazyWithPreload(() => import("./components/Practice/PracticePage"));
const MockExam = lazyWithPreload(() => import("./tools/MockExam/MockExam"));
const DailyQuestion = lazyWithPreload(() => import("./components/Daily/DailyQuestion"));

// First path segment -> the lazy pages that route can render.
const pagesBySection: Record<string, Array<{ preload: () => Promise<unknown> }>> = {
  "lab-run": [LabRun],
  learn: [LearnHub, LearnArticle],
  visuals: [VisualAtlas],
  guides: [MicroBasics],
  practice: [PracticePage],
  search: [GlobalSearch],
  auth: [AuthPage],
  login: [AuthPage],
  register: [AuthPage],
  account: [AccountPage],
  "ascp-microbiology-review": [ASCPReviewPage],
  "biochemical-calculator": [BioCalculator],
  "gram-positive-roadmap": [GramPositiveRoadmap],
  "gram-negative-roadmap": [GramNegativeRoadmap],
  "obligate-anaerobe-roadmap": [ObligateAnaerobeRoadmap],
  "biochemical-tests": [BiochemicalTests],
  "unknown-isolate-workup": [UnknownIsolateWorkup],
  "special-pathogens": [SpecialPathogensHub],
  "syndrome-diagnostic-path": [SyndromeDiagnosticPath],
  "do-not-routine-culture": [DoNotRoutineCulture],
  "study-quiz": [StudyQuiz],
  "case-study-simulator": [CaseStudySimulator],
  flashcards: [Flashcards],
  "certification-study-paths": [CertificationStudyPaths],
  "image-credits": [ImageCredits],
  pro: [ProPreview],
  "mock-exam": [MockExam],
  daily: [DailyQuestion],
  // Label aliases; see routeAliases in Shell/navigation.ts.
  atlas: [VisualAtlas],
  review: [PracticePage],
  tools: [MicroBasics]
};

/** Downloads the code for the page at `pathname`. Resolves immediately for eager pages. */
export const preloadRoute = (pathname: string) => {
  const section = pathname.split("/")[1] ?? "";
  return Promise.all((pagesBySection[section] ?? []).map((page) => page.preload()));
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />}>
        <Route index element={null} />
        <Route path="about" element={<About />} />
        <Route path="disclaimer" element={<InfoPage page="disclaimer" />} />
        <Route path="terms" element={<InfoPage page="terms" />} />
        <Route path="privacy" element={<InfoPage page="privacy" />} />
        <Route path="refund-policy" element={<InfoPage page="refund" />} />
        <Route path="faq" element={<InfoPage page="faq" />} />
        <Route path="mission" element={<InfoPage page="mission" />} />
        <Route path="lab-run/:slug?" element={<LabRun />} />
        <Route path="learn" element={<LearnHub />} />
        <Route path="learn/:slug" element={<LearnArticle />} />
        <Route path="visuals" element={<VisualAtlas />} />
        <Route path="visuals/:slug" element={<VisualAtlas />} />
        <Route path="guides" element={<MicroBasics />} />
        <Route path="study-plan" element={<StudyPlan />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="search" element={<GlobalSearch />} />
        <Route path="auth" element={<AuthPage />} />
        <Route path="login" element={<AuthPage />} />
        <Route path="register" element={<AuthPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="ascp-microbiology-review" element={<ASCPReviewPage />} />
        <Route path="biochemical-calculator" element={<BioCalculator />} />
        <Route path="gram-positive-roadmap" element={<GramPositiveRoadmap />} />
        <Route path="gram-negative-roadmap" element={<GramNegativeRoadmap />} />
        <Route path="obligate-anaerobe-roadmap" element={<ObligateAnaerobeRoadmap />} />
        <Route path="biochemical-tests" element={<BiochemicalTests />} />
        <Route path="unknown-isolate-workup" element={<UnknownIsolateWorkup />} />
        <Route path="special-pathogens" element={<SpecialPathogensHub />} />
        <Route path="syndrome-diagnostic-path" element={<SyndromeDiagnosticPath />} />
        <Route path="do-not-routine-culture" element={<DoNotRoutineCulture />} />
        <Route path="study-quiz" element={<StudyQuiz />} />
        <Route path="case-study-simulator" element={<CaseStudySimulator />} />
        <Route path="flashcards" element={<Flashcards />} />
        <Route path="certification-study-paths" element={<CertificationStudyPaths />} />
        <Route path="image-credits" element={<ImageCredits />} />
        <Route path="pro" element={<ProPreview />} />
        <Route path="mock-exam" element={<MockExam />} />
        {/* One page for every day. The date is ?d=YYYY-MM-DD rather than a path
            segment, so a link shared months ago still resolves to a real file.
            See the note in components/Daily/DailyQuestion.tsx. */}
        <Route path="daily" element={<DailyQuestion />} />
        {/* The nav labels say Atlas, Review and Tools, so people type those
            URLs. Each renders its section's page and canonicals to the real
            route. See routeAliases in Shell/navigation.ts. */}
        <Route path="atlas" element={<VisualAtlas />} />
        <Route path="review" element={<PracticePage />} />
        <Route path="tools" element={<MicroBasics />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
