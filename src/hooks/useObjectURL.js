import { useEffect, useState } from 'react'

// Create + revoke an object URL for a Blob safely.
export function useObjectURL(blob) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    if (!blob) {
      setUrl(null)
      return
    }
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])
  return url
}

export default useObjectURL
