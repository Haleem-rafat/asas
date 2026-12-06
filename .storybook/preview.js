import 'animate.css'
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'react-toastify/dist/ReactToastify.css'
import 'semantic-ui-css/components/icon.min.css'
import '../src/assets/css/app.css'
import '../src/assets/css/buttons.css'
import '../src/assets/css/tailwind.css'

/** @type { import('@storybook/react').Preview } */

const preview = {
  parameters: {
    actions: {argTypesRegex: '^on[A-Z].*'},
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
}

export default preview
