import {Table} from 'semantic-ui-react'
import {useLanguage} from '../../../lib/language-context'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import {formatDate} from '../../../utils/time-utils'

export const ProfileAttachment = ({title, type, data, user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <div className="max-w-lg mx-auto mb-8">
      <div className="flex justify-between my-4">
        <h3 className="font-bold">{title}</h3>
      </div>

      {data?.path && (
        <Table basic celled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.file]}
              </Table.HeaderCell>
              {type !== 'cv' && (
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.expires]}
                </Table.HeaderCell>
              )}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.Cell>
                <a
                  href={data.link}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {selectedContent[localizationKeys.attachments]}
                </a>
              </Table.Cell>
              {type !== 'cv' && (
                <Table.Cell>{formatDate(data.expires)}</Table.Cell>
              )}
            </Table.Row>
          </Table.Body>
        </Table>
      )}
    </div>
  )
}
