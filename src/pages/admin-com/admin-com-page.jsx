import React from 'react'
import {Button, Tab} from 'semantic-ui-react'
import ActiveTransactions from '../../components/admin-com/active-transactions'
import NewTransaction from '../../components/admin-com/new-transaction'
import ArchivedTransactions from '../../components/admin-com/archived-transactions'
import LoadingSegment from '../../components/common/loading-segment'
import InputFilter from '../../components/filters/input-filter'
import useTab from '../../hooks/use-tab'
import routes from '../../routes'
import withSystemPermission from '../../components/common/withSystemPermission'
import {allPermissions} from '../../permissions'
import {useAuthState} from '../../context/auth-context'
import content from '../../localization/content'
import {useLanguage} from '../../lib/language-context'
import localizationKeys from '../../localization/localization-keys'
import {ModuleContainer} from '../../components/UI'

const AdminComPage = () => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [forceReload, setForceReload] = React.useState(false)

  const {user} = useAuthState()

  const panes = React.useMemo(
    () => [
      {
        menuItem: `${selectedContent[localizationKeys.activeTransactions]}`,
        route: routes.adminCom.activeTransactions,
        render: () => <ActiveTransactions forceReload={forceReload} />,
      },
      {
        menuItem: `${selectedContent[localizationKeys.archivedTransactions]}`,
        route: routes.adminCom.history,
        render: () => <ArchivedTransactions forceReload={forceReload} />,
      },
    ],
    [forceReload],
  )

  const {activeIndex, onTabChange} = useTab({panes})

  return (
    <ModuleContainer
      title={selectedContent[localizationKeys.adminCom]}
      action={withSystemPermission(
        <Button
          className="font-serifAR"
          primary
          size="small"
          onClick={() => setIsModalOpen(true)}
        >
          {selectedContent[localizationKeys.create]}
        </Button>,
        false,
        user?.role,
        [allPermissions.system.adminCom.CREATE_TRANSACTION],
      )}
    >
      <div>
        <InputFilter
          name="search"
          label={selectedContent[localizationKeys.searchByTransactionNumber]}
        />
      </div>

      <LoadingSegment className="border-0 bg-transparent shadow-none">
        <Tab
          menu={{
            secondary: true,
            pointing: true,
            className: 'flex flex-wrap',
          }}
          panes={panes}
          activeIndex={activeIndex}
          onTabChange={onTabChange}
        />
      </LoadingSegment>

      {isModalOpen && (
        <NewTransaction
          isOpen={isModalOpen}
          setIsOpen={setIsModalOpen}
          setForceReload={setForceReload}
        />
      )}
    </ModuleContainer>
  )
}

export default AdminComPage
