import { http, HttpResponse } from 'msw'
import type {
  BoardPost,
  FeedbackComment,
  JoinRequest,
  Project,
  ProjectInput,
  Screenshot,
  User,
} from '../api/types'
import { getMockSessionUserId, setMockSessionUserId } from '../lib/mockSession'
import {
  createSeed,
  type DbBoardPost,
  type DbComment,
  type DbJoinRequest,
  type DbProject,
  type DbScreenshot,
  type DbUser,
  type MockDb,
} from './seed'

const db: MockDb = createSeed()
let sequence = 0

function nextId(prefix: string): string {
  sequence += 1
  return `${prefix}-${Date.now().toString(36)}-${sequence}`
}

function errorResponse(status: number, detail: string) {
  return HttpResponse.json({ detail }, { status })
}

function userById(id: string): DbUser {
  return (
    db.users.find(user => user.id === id) ?? {
      id,
      username: 'unknown',
      avatar_url: '',
      created_at: new Date(0).toISOString(),
    }
  )
}

function toUser(user: DbUser): User {
  return {
    id: user.id,
    username: user.username,
    avatar_url: user.avatar_url,
    created_at: user.created_at,
  }
}

function currentUser(): DbUser | null {
  const userId = getMockSessionUserId()
  if (!userId) return null
  return db.users.find(user => user.id === userId) ?? null
}

function serializeComment(comment: DbComment): FeedbackComment {
  return {
    id: comment.id,
    screenshot_id: comment.screenshotId,
    author: toUser(userById(comment.authorId)),
    x: comment.x,
    y: comment.y,
    body: comment.body,
    created_at: comment.created_at,
  }
}

function serializeScreenshot(screenshot: DbScreenshot): Screenshot {
  return {
    id: screenshot.id,
    project_id: screenshot.projectId,
    image_url: screenshot.imageUrl,
    comments: db.comments
      .filter(comment => comment.screenshotId === screenshot.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(serializeComment),
  }
}

function serializeProject(projectId: string, trail: ReadonlySet<string> = new Set()): Project | null {
  const project = db.projects.find(item => item.id === projectId)
  if (!project) return null

  const nextTrail = new Set(trail)
  nextTrail.add(project.id)

  const parent =
    project.parentProjectId && !nextTrail.has(project.parentProjectId)
      ? serializeProject(project.parentProjectId, nextTrail)
      : null

  return {
    id: project.id,
    owner: toUser(userById(project.ownerId)),
    name: project.name,
    description: project.description,
    demo_url: project.demo_url,
    repo_url: project.repo_url,
    key_prompts: project.key_prompts,
    ai_tools: project.ai_tools,
    parent_project: parent,
    screenshots: project.screenshotIds
      .map(screenshotId => db.screenshots.find(screenshot => screenshot.id === screenshotId))
      .filter((screenshot): screenshot is DbScreenshot => screenshot !== undefined)
      .map(serializeScreenshot),
    created_at: project.created_at,
    updated_at: project.updated_at,
  }
}

function serializedProject(projectId: string): Project {
  const project = serializeProject(projectId)
  if (!project) throw new Error(`Unknown mock project: ${projectId}`)
  return project
}

function serializeBoardPost(post: DbBoardPost): BoardPost {
  return {
    id: post.id,
    author: toUser(userById(post.authorId)),
    title: post.title,
    description: post.description,
    project_id: post.projectId,
    status: post.status,
    created_at: post.created_at,
  }
}

function serializeJoinRequest(request: DbJoinRequest): JoinRequest {
  return {
    id: request.id,
    post_id: request.postId,
    requester: toUser(userById(request.requesterId)),
    message: request.message,
    status: request.status,
    created_at: request.created_at,
  }
}

async function readObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json()
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      return body as Record<string, unknown>
    }
    return null
  } catch {
    return null
  }
}

function parseStringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null
  const items: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') return null
    const trimmed = item.trim()
    if (trimmed) items.push(trimmed)
  }
  return items
}

function parseProjectInput(body: Record<string, unknown>): ProjectInput | null {
  if (typeof body.name !== 'string' || !body.name.trim()) return null

  const input: ProjectInput = { name: body.name.trim() }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') return null
    input.description = body.description
  }
  if (body.demo_url !== undefined) {
    if (typeof body.demo_url !== 'string') return null
    input.demo_url = body.demo_url
  }
  if (body.repo_url !== undefined) {
    if (typeof body.repo_url !== 'string') return null
    input.repo_url = body.repo_url
  }
  if (body.key_prompts !== undefined) {
    const prompts = parseStringList(body.key_prompts)
    if (prompts === null) return null
    input.key_prompts = prompts
  }
  if (body.ai_tools !== undefined) {
    const tools = parseStringList(body.ai_tools)
    if (tools === null) return null
    input.ai_tools = tools
  }

  return input
}

function cleanOptional(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const trimmed = value.trim()
  return trimmed ? trimmed : undefined
}

function projectFields(input: ProjectInput) {
  return {
    name: input.name.trim(),
    description: cleanOptional(input.description),
    demo_url: cleanOptional(input.demo_url),
    repo_url: cleanOptional(input.repo_url),
    key_prompts: input.key_prompts ?? [],
    ai_tools: input.ai_tools ?? [],
  }
}

export const handlers = [
  http.get('/api/auth/me', () => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    return HttpResponse.json(toUser(user))
  }),

  http.post('/api/auth/logout', () => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    setMockSessionUserId(null)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get('/api/users/:username', ({ params }) => {
    const username = String(params.username)
    const user = db.users.find(item => item.username === username)
    if (!user) return errorResponse(404, 'User not found')
    const projects = db.projects
      .filter(project => project.ownerId === user.id)
      .map(project => serializedProject(project.id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
    return HttpResponse.json({ user: toUser(user), projects })
  }),

  http.get('/api/projects', () => {
    const projects = db.projects
      .map(project => serializedProject(project.id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
    return HttpResponse.json(projects)
  }),

  http.post('/api/projects', async ({ request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const body = await readObject(request)
    const input = body ? parseProjectInput(body) : null
    if (!input) return errorResponse(400, 'A project name is required')
    const now = new Date().toISOString()
    const project: DbProject = {
      id: nextId('p'),
      ownerId: user.id,
      ...projectFields(input),
      parentProjectId: null,
      screenshotIds: [],
      created_at: now,
      updated_at: now,
    }
    db.projects.push(project)
    return HttpResponse.json(serializedProject(project.id), { status: 201 })
  }),

  http.get('/api/projects/:projectId', ({ params }) => {
    const project = serializeProject(String(params.projectId))
    if (!project) return errorResponse(404, 'Project not found')
    return HttpResponse.json(project)
  }),

  http.patch('/api/projects/:projectId', async ({ params, request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const project = db.projects.find(item => item.id === String(params.projectId))
    if (!project) return errorResponse(404, 'Project not found')
    if (project.ownerId !== user.id) {
      return errorResponse(403, 'You can only edit your own projects')
    }
    const body = await readObject(request)
    const input = body ? parseProjectInput(body) : null
    if (!input) return errorResponse(400, 'A project name is required')
    const fields = projectFields(input)
    project.name = fields.name
    project.description = fields.description
    project.demo_url = fields.demo_url
    project.repo_url = fields.repo_url
    project.key_prompts = fields.key_prompts
    project.ai_tools = fields.ai_tools
    project.updated_at = new Date().toISOString()
    return HttpResponse.json(serializedProject(project.id))
  }),

  http.delete('/api/projects/:projectId', ({ params }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const index = db.projects.findIndex(item => item.id === String(params.projectId))
    if (index === -1) return errorResponse(404, 'Project not found')
    const project = db.projects[index]
    if (project.ownerId !== user.id) {
      return errorResponse(403, 'You can only delete your own projects')
    }
    db.projects.splice(index, 1)
    const screenshotIds = new Set(project.screenshotIds)
    db.screenshots = db.screenshots.filter(screenshot => !screenshotIds.has(screenshot.id))
    db.comments = db.comments.filter(comment => !screenshotIds.has(comment.screenshotId))
    for (const post of db.boardPosts) {
      if (post.projectId === project.id) post.projectId = null
    }
    return new HttpResponse(null, { status: 204 })
  }),

  http.post('/api/projects/:projectId/fork', async ({ params, request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const source = db.projects.find(item => item.id === String(params.projectId))
    if (!source) return errorResponse(404, 'Project not found')
    const body = await readObject(request)
    const input = body ? parseProjectInput(body) : null
    if (!input) return errorResponse(400, 'A project name is required')
    const now = new Date().toISOString()
    const fork: DbProject = {
      id: nextId('p'),
      ownerId: user.id,
      ...projectFields(input),
      parentProjectId: source.id,
      screenshotIds: [],
      created_at: now,
      updated_at: now,
    }
    db.projects.push(fork)
    return HttpResponse.json(serializedProject(fork.id), { status: 201 })
  }),

  http.post('/api/projects/:projectId/screenshots', async ({ params, request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const project = db.projects.find(item => item.id === String(params.projectId))
    if (!project) return errorResponse(404, 'Project not found')
    if (project.ownerId !== user.id) {
      return errorResponse(403, 'You can only add screenshots to your own projects')
    }
    const body = await readObject(request)
    const imageUrl = body?.image_url
    if (typeof imageUrl !== 'string' || !imageUrl.trim()) {
      return errorResponse(400, 'image_url is required')
    }
    const screenshot: DbScreenshot = {
      id: nextId('s'),
      projectId: project.id,
      imageUrl: imageUrl.trim(),
    }
    db.screenshots.push(screenshot)
    project.screenshotIds.push(screenshot.id)
    project.updated_at = new Date().toISOString()
    return HttpResponse.json(serializeScreenshot(screenshot), { status: 201 })
  }),

  http.get('/api/screenshots/:screenshotId/comments', ({ params }) => {
    const screenshotId = String(params.screenshotId)
    const screenshot = db.screenshots.find(item => item.id === screenshotId)
    if (!screenshot) return errorResponse(404, 'Screenshot not found')
    const comments = db.comments
      .filter(comment => comment.screenshotId === screenshotId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(serializeComment)
    return HttpResponse.json(comments)
  }),

  http.post('/api/screenshots/:screenshotId/comments', async ({ params, request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const screenshot = db.screenshots.find(item => item.id === String(params.screenshotId))
    if (!screenshot) return errorResponse(404, 'Screenshot not found')
    const body = await readObject(request)
    if (!body) return errorResponse(400, 'Invalid comment')
    const { x, y } = body
    const text = body.body
    if (
      typeof x !== 'number' ||
      Number.isNaN(x) ||
      x < 0 ||
      x > 1 ||
      typeof y !== 'number' ||
      Number.isNaN(y) ||
      y < 0 ||
      y > 1
    ) {
      return errorResponse(400, 'x and y must be numbers between 0 and 1')
    }
    if (typeof text !== 'string' || !text.trim()) {
      return errorResponse(400, 'Comment body is required')
    }
    const comment: DbComment = {
      id: nextId('c'),
      screenshotId: screenshot.id,
      authorId: user.id,
      x,
      y,
      body: text.trim(),
      created_at: new Date().toISOString(),
    }
    db.comments.push(comment)
    return HttpResponse.json(serializeComment(comment), { status: 201 })
  }),

  http.delete('/api/comments/:commentId', ({ params }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const comment = db.comments.find(item => item.id === String(params.commentId))
    if (!comment) return errorResponse(404, 'Comment not found')
    const screenshot = db.screenshots.find(item => item.id === comment.screenshotId)
    const project = screenshot
      ? db.projects.find(item => item.id === screenshot.projectId)
      : undefined
    const canDelete = comment.authorId === user.id || project?.ownerId === user.id
    if (!canDelete) return errorResponse(403, 'You can only delete your own comments')
    db.comments = db.comments.filter(item => item.id !== comment.id)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get('/api/board-posts', () => {
    const posts = [...db.boardPosts]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(serializeBoardPost)
    return HttpResponse.json(posts)
  }),

  http.post('/api/board-posts', async ({ request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const body = await readObject(request)
    if (!body || typeof body.title !== 'string' || !body.title.trim()) {
      return errorResponse(400, 'A post title is required')
    }

    const rawProjectId = body.project_id
    let projectId: string | null = null
    if (rawProjectId !== undefined && rawProjectId !== null) {
      if (typeof rawProjectId !== 'string') {
        return errorResponse(400, 'project_id must be a string or null')
      }
      if (!db.projects.some(project => project.id === rawProjectId)) {
        return errorResponse(400, 'Project not found')
      }
      projectId = rawProjectId
    }

    const rawDescription = body.description
    if (rawDescription !== undefined && typeof rawDescription !== 'string') {
      return errorResponse(400, 'Description must be a string')
    }

    const post: DbBoardPost = {
      id: nextId('b'),
      authorId: user.id,
      title: body.title.trim(),
      description: typeof rawDescription === 'string' ? cleanOptional(rawDescription) : undefined,
      projectId,
      status: 'open',
      created_at: new Date().toISOString(),
    }
    db.boardPosts.push(post)
    return HttpResponse.json(serializeBoardPost(post), { status: 201 })
  }),

  http.get('/api/board-posts/:postId', ({ params }) => {
    const post = db.boardPosts.find(item => item.id === String(params.postId))
    if (!post) return errorResponse(404, 'Board post not found')
    return HttpResponse.json(serializeBoardPost(post))
  }),

  http.delete('/api/board-posts/:postId', ({ params }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const post = db.boardPosts.find(item => item.id === String(params.postId))
    if (!post) return errorResponse(404, 'Board post not found')
    if (post.authorId !== user.id) {
      return errorResponse(403, 'You can only delete your own posts')
    }
    db.boardPosts = db.boardPosts.filter(item => item.id !== post.id)
    db.joinRequests = db.joinRequests.filter(item => item.postId !== post.id)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get('/api/board-posts/:postId/join-requests', ({ params }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const post = db.boardPosts.find(item => item.id === String(params.postId))
    if (!post) return errorResponse(404, 'Board post not found')
    if (post.authorId !== user.id) {
      return errorResponse(403, 'Only the post owner can view join requests')
    }
    const requests = db.joinRequests
      .filter(request => request.postId === post.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(serializeJoinRequest)
    return HttpResponse.json(requests)
  }),

  http.post('/api/board-posts/:postId/join-requests', async ({ params, request }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const post = db.boardPosts.find(item => item.id === String(params.postId))
    if (!post) return errorResponse(404, 'Board post not found')
    if (post.authorId === user.id) {
      return errorResponse(403, 'You cannot request to join your own post')
    }
    if (post.status === 'closed') return errorResponse(400, 'This post is closed')
    const body = await readObject(request)
    const rawMessage = body?.message
    if (rawMessage !== undefined && typeof rawMessage !== 'string') {
      return errorResponse(400, 'Message must be a string')
    }
    const joinRequest: DbJoinRequest = {
      id: nextId('r'),
      postId: post.id,
      requesterId: user.id,
      message: typeof rawMessage === 'string' ? cleanOptional(rawMessage) : undefined,
      status: 'pending',
      created_at: new Date().toISOString(),
    }
    db.joinRequests.push(joinRequest)
    return HttpResponse.json(serializeJoinRequest(joinRequest), { status: 201 })
  }),

  http.post('/api/join-requests/:requestId/accept', ({ params }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const joinRequest = db.joinRequests.find(item => item.id === String(params.requestId))
    if (!joinRequest) return errorResponse(404, 'Join request not found')
    const post = db.boardPosts.find(item => item.id === joinRequest.postId)
    if (!post) return errorResponse(404, 'Board post not found')
    if (post.authorId !== user.id) {
      return errorResponse(403, 'Only the post owner can accept join requests')
    }
    for (const other of db.joinRequests) {
      if (
        other.postId === post.id &&
        other.id !== joinRequest.id &&
        other.status === 'pending'
      ) {
        other.status = 'rejected'
      }
    }
    joinRequest.status = 'accepted'
    post.status = 'closed'
    return HttpResponse.json(serializeJoinRequest(joinRequest))
  }),

  http.post('/api/join-requests/:requestId/reject', ({ params }) => {
    const user = currentUser()
    if (!user) return errorResponse(401, 'Not authenticated')
    const joinRequest = db.joinRequests.find(item => item.id === String(params.requestId))
    if (!joinRequest) return errorResponse(404, 'Join request not found')
    const post = db.boardPosts.find(item => item.id === joinRequest.postId)
    if (!post) return errorResponse(404, 'Board post not found')
    if (post.authorId !== user.id) {
      return errorResponse(403, 'Only the post owner can reject join requests')
    }
    if (joinRequest.status === 'accepted') {
      return errorResponse(400, 'An accepted request cannot be rejected')
    }
    joinRequest.status = 'rejected'
    return HttpResponse.json(serializeJoinRequest(joinRequest))
  }),
]
