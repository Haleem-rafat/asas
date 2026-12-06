import {LanguageProvider} from '../../lib/language-context'
import Avatar from './avatar'

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction
export default {
  title: 'UI/Avatar',
  component: Avatar,
  tags: ['autodocs'],
}

const Template = args => (
  <LanguageProvider>
    <div className="flex h-full w-full items-center justify-center bg-primary-light p-5">
      <Avatar {...args} />
    </div>
  </LanguageProvider>
)

export const Default = Template.bind({})

Default.args = {
  user: {
    firstNameEN: 'Admin',
    firstNameAR: 'أدمن',
    lastNameEN: 'Asas',
    lastNameAR: 'أساس',
    avatar: {
      link: 'https://png.pngtree.com/png-vector/20220709/ourmid/pngtree-businessman-user-avatar-wearing-suit-with-red-tie-png-image_5809521.png',
    },
    isAdmin: false,
    departmentsAccess: [
      {
        department: {
          nameEN: 'Admin',
          nameAR: 'أدمن',
        },
      },
    ],
  },
}

export const AdminUser = Template.bind({})

AdminUser.args = {
  user: {
    ...Default.args.user,
    isAdmin: true,
  },
}
