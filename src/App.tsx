import { useEffect } from "react"
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom"
import { SiteLayout } from "./components/SiteLayout"
import { HomePage } from "./pages/HomePage"
import { InterviewPage } from "./pages/InterviewPage"
import { NotFoundPage } from "./pages/NotFoundPage"
import { ProjectDetailPage } from "./pages/ProjectDetailPage"
import { ProjectsPage } from "./pages/ProjectsPage"
import { SolutionPage } from "./pages/SolutionPage"

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
    }
    // 仅在切换页面路径时复位滚动；页内锚点跳转交给浏览器原生处理。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="interview" element={<InterviewPage />} />
          <Route path="solution" element={<SolutionPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
