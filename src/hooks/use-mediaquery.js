import React from 'react'

function useMediaQuery(query, initialState = false) {
  // read the real value on the first render, so phones don't start with the
  // desktop layout and animate into the mobile one
  const [state, setState] = React.useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(query).matches
      : initialState,
  )
  React.useDebugValue(
    {query, initialState},
    ({query, initialState}) => `\`${query}\` => ${initialState}`,
  )

  React.useEffect(() => {
    let mounted = true
    const mql = window.matchMedia(query)
    function onChange() {
      if (!mounted) {
        return
      }
      setState(Boolean(mql.matches))
    }

    mql.addListener(onChange)
    setState(mql.matches)

    return () => {
      mounted = false
      mql.removeListener(onChange)
    }
  }, [query])

  return state
}

export default useMediaQuery
