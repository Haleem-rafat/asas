import React from 'react'
import {RiAddFill} from 'react-icons/ri'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import DepartmentDetailsModal from './department-details-modal'
import DepartmentItem from './department-item'
import NewDepartmentModal from './new-department-modal'

const Departments = () => {
  const [viewingDetailsOf, setViewDetailsOf] = React.useState(null)
  const [addingNewDepartment, setAddingNewDepartment] = React.useState(null)
  const [forceReload, setForceReload] = React.useState(null)

  const {run, isLoading, isIdle, data} = useAxios({data: []})
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  React.useEffect(() => {
    run(authAxios.get(api.department.get({type: 'normal'})))
  }, [run, forceReload])

  return (
    <Tab.Pane
      loading={isLoading}
      className={`${
        data?.length > 0 ? 'animate-in' : ''
      } shadow-none p-0 flex items-center gap-3 flex-wrap`}
    >
      {isLoading || isIdle ? null : (
        <div>
          <section className="mt-4">
            <h3 className="mb-2">
              {selectedContent[localizationKeys.departments]}
            </h3>
            <div className="flex items-start gap-3 flex-wrap">
              {data
                ?.filter(d => !d.isCentral)
                .map(d => (
                  <DepartmentItem
                    department={d}
                    mainDepartment={d.mainDepartment}
                    onClick={() => setViewDetailsOf(d)}
                  />
                ))}

              <div
                onClick={() => setAddingNewDepartment(true)}
                className="h-32 w-72 flex items-center justify-center bg-primary-lighter rounded-md text-primary-dark cursor-pointer hover:bg-primary-light hover:text-white"
              >
                <RiAddFill size="40" />
              </div>
            </div>
          </section>
        </div>
      )}

      <NewDepartmentModal
        isOpen={addingNewDepartment}
        onClose={() => setAddingNewDepartment(p => !p)}
        reload={() => setForceReload(p => !p)}
      />

      {viewingDetailsOf && (
        <DepartmentDetailsModal
          isOpen={viewingDetailsOf}
          onClose={() => setViewDetailsOf(p => !p)}
          department={viewingDetailsOf}
          reload={() => setForceReload(p => !p)}
        />
      )}
    </Tab.Pane>
  )
}

export default Departments
