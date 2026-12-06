import React from 'react'
import {RiUploadCloud2Line, RiDeleteBin7Fill} from 'react-icons/ri'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

function FileAttachment({id, label, setAttachmentData}) {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const [file, setFile] = React.useState(null)

  const handleOnSelectedFile = e => {
    setFile(e.target.files[0])
    setAttachmentData(e.target.files[0])
  }

  const clearAttachment = () => {
    setFile(null)
    setAttachmentData(null)
  }

  return (
    <>
      {file ? (
        <div className="flex justify-between my-4">
          <span className="break-all">
            <strong>{selectedContent.fileName || 'File name'}</strong>:{' '}
            {file.name}
          </span>
          <div
            className="text-red-500 flex items-center justify-center cursor-pointer"
            onClick={clearAttachment}
          >
            <RiDeleteBin7Fill size="16" className="ltr:mr-3 rtl:ml-3" />
            {/* {selectedContent.clear} */}
            {selectedContent[localizationKeys.clear]}
          </div>
        </div>
      ) : (
        <>
          <input
            type="file"
            id={id}
            accept="*/*"
            className="hidden"
            onChange={handleOnSelectedFile}
          />
          <label htmlFor={id} className="text-primary flex my-4">
            <div className="flex items-center justify-center cursor-pointer">
              <RiUploadCloud2Line size="24" className="ltr:mr-3 rtl:ml-3" />
              <span>
                {label ||
                  `${selectedContent[localizationKeys.selectAFileToAttach]}`}
              </span>
            </div>
          </label>
        </>
      )}
    </>
  )
}

export default FileAttachment
