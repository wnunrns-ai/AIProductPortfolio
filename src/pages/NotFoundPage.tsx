import { Link } from "react-router-dom"
import { usePageTitle } from "./usePageTitle"

export function NotFoundPage() {
  usePageTitle("页面不存在")

  return (
    <div className="page">
      <header className="page-intro">
        <h1>页面不存在</h1>
        <p className="lead">这个地址没有对应内容。</p>
        <Link className="button" to="/">
          返回主页
        </Link>
      </header>
    </div>
  )
}
