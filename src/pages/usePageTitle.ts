import { useEffect } from "react"
import { site } from "../data/portfolio"

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ${site.name}`
  }, [title])
}
