const FOLDER_NAME = 'OG Demos'
const MIME_FOLDER = 'application/vnd.google-apps.folder'
const MIME_JSON = 'application/json'

async function request(url, accessToken, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Drive API error ${res.status}: ${text}`)
  }
  return res.json()
}

export async function getOrCreateFolder(accessToken) {
  const search = await request(
    `https://www.googleapis.com/drive/v3/files?q=name='${FOLDER_NAME}' and mimeType='${MIME_FOLDER}' and trashed=false&fields=files(id,name)`,
    accessToken
  )
  if (search.files.length > 0) return search.files[0].id

  const folder = await request(
    'https://www.googleapis.com/drive/v3/files',
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': MIME_JSON },
      body: JSON.stringify({ name: FOLDER_NAME, mimeType: MIME_FOLDER }),
    }
  )
  return folder.id
}

export async function saveProject(accessToken, projectData, existingFileId = null) {
  const folderId = await getOrCreateFolder(accessToken)
  const metadata = {
    name: `${projectData.projectName}.sms`,
    mimeType: MIME_JSON,
    ...(existingFileId ? {} : { parents: [folderId] }),
  }

  const form = new FormData()
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: MIME_JSON }))
  form.append('file', new Blob([JSON.stringify(projectData)], { type: MIME_JSON }))

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart'

  const res = await fetch(url, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: form,
  })
  if (!res.ok) throw new Error(`Save failed: ${res.status}`)
  return res.json()
}

export async function listProjects(accessToken) {
  const folderId = await getOrCreateFolder(accessToken)
  const data = await request(
    `https://www.googleapis.com/drive/v3/files?q='${folderId}' in parents and trashed=false&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime desc`,
    accessToken
  )
  return data.files
}

export async function loadProject(accessToken, fileId) {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  )
  if (!res.ok) throw new Error(`Load failed: ${res.status}`)
  return res.json()
}

export async function deleteProjectFile(accessToken, fileId) {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  )
  if (!res.ok) throw new Error(`Delete failed: ${res.status}`)
}
