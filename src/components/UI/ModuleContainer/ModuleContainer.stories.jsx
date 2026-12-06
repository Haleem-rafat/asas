import ModuleContainer from './ModuleContainer'

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction
export default {
  title: 'UI/Layouts/Module Container',
  component: ModuleContainer,
  tags: ['autodocs'],
}

const Template = args => <ModuleContainer {...args} />
export const Default = Template.bind({})
Default.args = {
  title: 'Random Text',
}
