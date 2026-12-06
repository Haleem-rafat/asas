import {MemoryRouter} from 'react-router-dom'
import {MdGroups} from 'react-icons/md'
import DashboardFeature from './DashboardFeature'

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction
export default {
  title: 'UI/Cards/Dashboard Feature',
  component: DashboardFeature,
  tags: ['autodocs'],
}

const Template = args => (
  <MemoryRouter>
    <DashboardFeature {...args} />
  </MemoryRouter>
)

export const Default = Template.bind({})
Default.args = {
  icon: MdGroups,
  title: 'Random Text',
}
