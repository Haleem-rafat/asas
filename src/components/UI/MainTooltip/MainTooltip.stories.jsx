import {Button} from 'semantic-ui-react'
import {MainTooltip} from '..'

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction
export default {
  title: 'UI/Tooltip',
  component: MainTooltip,
  tags: ['autodocs'],

}

const Template = args => <MainTooltip {...args} />

export const Default = Template.bind({})
Default.args = {
  trigger: <Button size="mini" basic className="px-2.5" content="Hover Me" />,
  tip: 'This is a tooltip',
}
