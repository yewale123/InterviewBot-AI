import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileSpreadsheet, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'
import { candidatesApi } from '../services/api'

export default function ExcelUpload() {
  const [uploading, setUploading] = useState(false)
  const qc = useQueryClient()

  const onDrop = useCallback(
    async (files: File[]) => {
      const file = files[0]
      if (!file) return
      setUploading(true)
      try {
        const created = await candidatesApi.upload(file)
        toast.success(`Imported ${created.length} candidate(s) successfully`)
        qc.invalidateQueries({ queryKey: ['candidates'] })
      } catch (err: any) {
        toast.error(err?.response?.data?.detail ?? 'Upload failed')
      } finally {
        setUploading(false)
      }
    },
    [qc]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    disabled: uploading,
  })

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
        ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}
    >
      <input {...getInputProps()} />
      {uploading ? (
        <div className="flex flex-col items-center gap-2 text-gray-500">
          <Loader2 size={32} className="animate-spin text-primary-500" />
          <p className="text-sm">Importing candidates…</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-gray-500">
          {isDragActive ? (
            <Upload size={32} className="text-primary-500" />
          ) : (
            <FileSpreadsheet size={32} className="text-gray-400" />
          )}
          <p className="text-sm font-medium">
            {isDragActive ? 'Drop your Excel file here' : 'Drag & drop Excel file, or click to browse'}
          </p>
          <p className="text-xs text-gray-400">
            Supports .xlsx and .xls — columns: <strong>name</strong>, <strong>email</strong>,
            phone (optional), position (optional)
          </p>
        </div>
      )}
    </div>
  )
}
