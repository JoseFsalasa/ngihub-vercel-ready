import axios from "axios"

const BOOKSTACK_URL = process.env.BOOKSTACK_URL
const BOOKSTACK_TOKEN_ID = process.env.BOOKSTACK_TOKEN_ID
const BOOKSTACK_TOKEN_SECRET = process.env.BOOKSTACK_TOKEN_SECRET

const api = axios.create({
  baseURL: BOOKSTACK_URL,
  headers: {
    Authorization: `Token ${BOOKSTACK_TOKEN_ID}:${BOOKSTACK_TOKEN_SECRET}`,
    "Content-Type": "application/json",
  },
})

export async function findPageByName(pageName: string): Promise<any | null> {
  if (!BOOKSTACK_URL) {
    console.error("BookStack URL not configured")
    return null
  }

  try {
    const response = await api.get("/api/pages", {
      params: {
        "filter[name:eq]": pageName,
      },
    })

    if (response.data?.data?.length > 0) {
      return response.data.data[0]
    }

    return null
  } catch (error) {
    console.error("Error finding page in BookStack:", error)
    return null
  }
}

export async function updatePageContent(pageId: number, newContent: string, currentContent: string): Promise<void> {
  if (!BOOKSTACK_URL) return

  try {
    const updatedMarkdown = `${currentContent || ""}\n\n---\n\n${newContent}`

    await api.put(`/api/pages/${pageId}`, {
      markdown: updatedMarkdown,
    })

    console.log(`Page ${pageId} updated successfully in BookStack`)
  } catch (error) {
    console.error("Error updating page in BookStack:", error)
  }
}

export async function createNewPage(pageName: string, initialContent: string, bookId: number): Promise<any> {
  if (!BOOKSTACK_URL) {
    throw new Error("BookStack URL not configured")
  }

  try {
    const response = await api.post("/api/pages", {
      book_id: bookId,
      name: pageName,
      markdown: initialContent,
    })

    console.log(`✅ Page "${pageName}" created successfully. View it here: ${response.data.url}`)
    return response.data
  } catch (error) {
    console.error("Error creating new page in BookStack:", error)
    throw error
  }
}
