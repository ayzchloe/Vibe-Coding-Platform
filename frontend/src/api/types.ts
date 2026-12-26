export interface ErrorResponse {
  detail: string
}

export interface User {
  id: string
  username: string
  avatar_url: string
  created_at?: string
}

export interface Project {
  id: string
  owner: User
  name: string
  description?: string
  demo_url?: string
  repo_url?: string
  key_prompts?: string[]
  ai_tools?: string[]
  parent_project?: Project | null
  screenshots?: Screenshot[]
  created_at: string
  updated_at?: string
}

export interface ProjectInput {
  name: string
  description?: string
  demo_url?: string
  repo_url?: string
  key_prompts?: string[]
  ai_tools?: string[]
}

export interface Screenshot {
  id: string
  project_id: string
  image_url: string
  comments?: FeedbackComment[]
}

export interface FeedbackComment {
  id: string
  screenshot_id: string
  author: User
  x: number
  y: number
  body: string
  created_at?: string
}

export interface FeedbackCommentInput {
  x: number
  y: number
  body: string
}

export type BoardPostStatus = 'open' | 'closed'

export interface BoardPost {
  id: string
  author: User
  title: string
  description?: string
  project_id?: string | null
  status: BoardPostStatus
  created_at?: string
}

export interface BoardPostInput {
  title: string
  description?: string
  project_id?: string | null
}

export type JoinRequestStatus = 'pending' | 'accepted' | 'rejected'

export interface JoinRequest {
  id: string
  post_id: string
  requester: User
  message?: string
  status: JoinRequestStatus
  created_at?: string
}

export interface JoinRequestInput {
  message?: string
}

export interface ProfileResponse {
  user: User
  projects: Project[]
}
