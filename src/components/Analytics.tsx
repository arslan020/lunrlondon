import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

function Analytics() {
  const location = useLocation()
  const firstView = useRef(true)

  useEffect(() => {
    if (firstView.current) {
      firstView.current = false
      return
    }
    window.gtag?.('event', 'page_view', {
      page_path: `${location.pathname}${location.search}`,
      page_location: window.location.href,
      page_title: document.title,
    })
  }, [location.pathname, location.search])

  return null
}

export default Analytics
