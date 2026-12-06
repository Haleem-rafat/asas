import React, {useEffect, useState} from 'react'
import {useHistory, useLocation} from 'react-router-dom'

const useTab = ({panes}) => {
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [isInitial, setInitial] = useState(true)

  const history = useHistory()
  const {pathname} = useLocation()

  function onTabChange(e, {panes, activeIndex}) {
    history.replace(`${panes[activeIndex]?.route}`)
  }

  React.useEffect(() => {
    for (let i = 0; i < panes.length; i++)
      if (pathname.split('?')[0].endsWith(panes[i]?.route)) setActiveIndex(i)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (isInitial) {
      // make the starting of the tabs as initial active route
      history.replace(`${panes[activeIndex]?.route}`)

      // this is a redundant confirmation to assure that this happens only once
      setInitial(false)
    }
  }, [])

  return {
    activeIndex,
    onTabChange,
  }
}

export default useTab
