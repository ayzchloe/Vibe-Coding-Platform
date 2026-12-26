import { api, apiUrl, type RequestOptions } from './client'
import type {
  BoardPost,
  BoardPostInput,
  FeedbackComment,
  FeedbackCommentInput,
  JoinRequest,
  JoinRequestInput,
  ProfileResponse,
  Project,
  ProjectInput,
  Screenshot,
  User,
} from './types'

const enc = encodeURIComponent

export const authApi = {
  me: (options?: RequestOptions) => api.get<User>('/auth/me', options),
  logout: () => api.post<void>('/auth/logout'),
  githubLoginUrl: () => apiUrl('/auth/github/login'),
}

export const usersApi = {
  getProfile: (username: string, options?: RequestOptions) =>
    api.get<ProfileResponse>(`/users/${enc(username)}`, options),
}

export const projectsApi = {
  list: (options?: RequestOptions) => api.get<Project[]>('/projects', options),
  create: (input: ProjectInput) => api.post<Project>('/projects', input),
  get: (projectId: string, options?: RequestOptions) =>
    api.get<Project>(`/projects/${enc(projectId)}`, options),
  update: (projectId: string, input: ProjectInput) =>
    api.patch<Project>(`/projects/${enc(projectId)}`, input),
  remove: (projectId: string) => api.delete<void>(`/projects/${enc(projectId)}`),
  fork: (projectId: string, input: ProjectInput) =>
    api.post<Project>(`/projects/${enc(projectId)}/fork`, input),
  addScreenshot: (projectId: string, imageUrl: string) =>
    api.post<Screenshot>(`/projects/${enc(projectId)}/screenshots`, {
      image_url: imageUrl,
    }),
}

export const commentsApi = {
  list: (screenshotId: string, options?: RequestOptions) =>
    api.get<FeedbackComment[]>(`/screenshots/${enc(screenshotId)}/comments`, options),
  create: (screenshotId: string, input: FeedbackCommentInput) =>
    api.post<FeedbackComment>(`/screenshots/${enc(screenshotId)}/comments`, input),
  remove: (commentId: string) => api.delete<void>(`/comments/${enc(commentId)}`),
}

export const boardApi = {
  listPosts: (options?: RequestOptions) => api.get<BoardPost[]>('/board-posts', options),
  createPost: (input: BoardPostInput) => api.post<BoardPost>('/board-posts', input),
  getPost: (postId: string, options?: RequestOptions) =>
    api.get<BoardPost>(`/board-posts/${enc(postId)}`, options),
  removePost: (postId: string) => api.delete<void>(`/board-posts/${enc(postId)}`),
  listJoinRequests: (postId: string, options?: RequestOptions) =>
    api.get<JoinRequest[]>(`/board-posts/${enc(postId)}/join-requests`, options),
  createJoinRequest: (postId: string, input: JoinRequestInput) =>
    api.post<JoinRequest>(`/board-posts/${enc(postId)}/join-requests`, input),
  acceptJoinRequest: (requestId: string) =>
    api.post<JoinRequest>(`/join-requests/${enc(requestId)}/accept`),
  rejectJoinRequest: (requestId: string) =>
    api.post<JoinRequest>(`/join-requests/${enc(requestId)}/reject`),
}
