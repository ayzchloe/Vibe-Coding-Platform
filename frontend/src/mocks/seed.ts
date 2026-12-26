import type { BoardPost, JoinRequestStatus } from '../api/types'

export interface DbUser {
  id: string
  username: string
  avatar_url: string
  created_at: string
}

export interface DbProject {
  id: string
  ownerId: string
  name: string
  description?: string
  demo_url?: string
  repo_url?: string
  key_prompts: string[]
  ai_tools: string[]
  parentProjectId: string | null
  screenshotIds: string[]
  created_at: string
  updated_at: string
}

export interface DbScreenshot {
  id: string
  projectId: string
  imageUrl: string
}

export interface DbComment {
  id: string
  screenshotId: string
  authorId: string
  x: number
  y: number
  body: string
  created_at: string
}

export interface DbBoardPost {
  id: string
  authorId: string
  title: string
  description?: string
  projectId: string | null
  status: BoardPost['status']
  created_at: string
}

export interface DbJoinRequest {
  id: string
  postId: string
  requesterId: string
  message?: string
  status: JoinRequestStatus
  created_at: string
}

export interface MockDb {
  users: DbUser[]
  projects: DbProject[]
  screenshots: DbScreenshot[]
  comments: DbComment[]
  boardPosts: DbBoardPost[]
  joinRequests: DbJoinRequest[]
}

export function createSeed(): MockDb {
  return {
    users: [
      {
        id: 'u-maya',
        username: 'maya',
        avatar_url: '/mock/avatar-maya.svg',
        created_at: '2026-01-08T09:15:00.000Z',
      },
      {
        id: 'u-dev',
        username: 'dev',
        avatar_url: '/mock/avatar-dev.svg',
        created_at: '2026-01-12T14:40:00.000Z',
      },
      {
        id: 'u-noor',
        username: 'noor',
        avatar_url: '/mock/avatar-noor.svg',
        created_at: '2026-02-02T11:05:00.000Z',
      },
    ],
    projects: [
      {
        id: 'p-promptdeck',
        ownerId: 'u-maya',
        name: 'PromptDeck',
        description: 'Turn rough outlines into editable slide decks with source-linked prompts.',
        demo_url: 'https://promptdeck.example.com',
        repo_url: 'https://github.com/maya/promptdeck',
        key_prompts: [
          'Turn a rough outline into a 10-slide deck with speaker notes.',
          'Keep citations attached to each slide and flag claims that need a source.',
          'Show a review diff when a prompt change alters slide order or copy.',
        ],
        ai_tools: ['Claude', 'GPT-4o'],
        parentProjectId: null,
        screenshotIds: ['s-promptdeck-1', 's-promptdeck-2'],
        created_at: '2026-01-19T10:20:00.000Z',
        updated_at: '2026-03-04T16:05:00.000Z',
      },
      {
        id: 'p-tracelog',
        ownerId: 'u-dev',
        name: 'Trace Log',
        description: 'A compact timeline for inspecting AI runs and prompt diffs.',
        demo_url: 'https://tracelog.example.com',
        repo_url: 'https://github.com/dev/tracelog',
        key_prompts: [
          'Summarize a failed run and point to the prompt change that likely caused it.',
          'Group tool calls by step and collapse noisy retries.',
        ],
        ai_tools: ['Cursor', 'Claude'],
        parentProjectId: null,
        screenshotIds: ['s-tracelog-1'],
        created_at: '2026-01-27T08:45:00.000Z',
        updated_at: '2026-02-22T12:30:00.000Z',
      },
      {
        id: 'p-tracelog-ui',
        ownerId: 'u-maya',
        name: 'Trace Log UI',
        description: 'Fork of Trace Log with a calmer review pane and keyboard-first diffs.',
        demo_url: 'https://tracelog-ui.example.com',
        repo_url: 'https://github.com/maya/tracelog-ui',
        key_prompts: [
          'Rework the run timeline into a compact review pane without losing prompt diffs.',
          'Add keyboard shortcuts for stepping between failed runs.',
        ],
        ai_tools: ['Cursor'],
        parentProjectId: 'p-tracelog',
        screenshotIds: [],
        created_at: '2026-02-25T15:10:00.000Z',
        updated_at: '2026-03-06T09:50:00.000Z',
      },
      {
        id: 'p-shotnotes',
        ownerId: 'u-maya',
        name: 'Shot Notes',
        description: 'Pinned screenshot feedback for fast design reviews.',
        demo_url: 'https://shotnotes.example.com',
        repo_url: 'https://github.com/maya/shotnotes',
        key_prompts: [
          'Let reviewers drop feedback pins on screenshots and keep threads anchored.',
          'Keep the comment composer compact enough for quick review passes.',
        ],
        ai_tools: ['Claude', 'v0'],
        parentProjectId: null,
        screenshotIds: ['s-shotnotes-1'],
        created_at: '2026-03-18T13:25:00.000Z',
        updated_at: '2026-03-21T10:10:00.000Z',
      },
      {
        id: 'p-runbook',
        ownerId: 'u-noor',
        name: 'Runbook',
        description: 'A tiny checklist runner for release days and incident follow-ups.',
        demo_url: 'https://runbook.example.com',
        repo_url: 'https://github.com/noor/runbook',
        key_prompts: [
          'Generate a release checklist from a short description of the change.',
          'Highlight unchecked steps that block the deploy.',
        ],
        ai_tools: ['GPT-4o', 'Codex'],
        parentProjectId: null,
        screenshotIds: ['s-runbook-1'],
        created_at: '2026-02-10T09:00:00.000Z',
        updated_at: '2026-03-09T17:20:00.000Z',
      },
    ],
    screenshots: [
      {
        id: 's-promptdeck-1',
        projectId: 'p-promptdeck',
        imageUrl: '/mock/screenshot-promptdeck.svg',
      },
      {
        id: 's-promptdeck-2',
        projectId: 'p-promptdeck',
        imageUrl: '/mock/screenshot-promptdeck-export.svg',
      },
      {
        id: 's-tracelog-1',
        projectId: 'p-tracelog',
        imageUrl: '/mock/screenshot-tracelog.svg',
      },
      {
        id: 's-shotnotes-1',
        projectId: 'p-shotnotes',
        imageUrl: '/mock/screenshot-shotnotes.svg',
      },
      {
        id: 's-runbook-1',
        projectId: 'p-runbook',
        imageUrl: '/mock/screenshot-runbook.svg',
      },
    ],
    comments: [
      {
        id: 'c-promptdeck-1',
        screenshotId: 's-promptdeck-1',
        authorId: 'u-dev',
        x: 0.62,
        y: 0.34,
        body: 'The prompt drawer could stay collapsed by default.',
        created_at: '2026-02-03T11:20:00.000Z',
      },
      {
        id: 'c-promptdeck-2',
        screenshotId: 's-promptdeck-1',
        authorId: 'u-maya',
        x: 0.24,
        y: 0.72,
        body: 'Moved the source chip below the title so it stops competing with slide copy.',
        created_at: '2026-02-03T14:05:00.000Z',
      },
      {
        id: 'c-promptdeck-3',
        screenshotId: 's-promptdeck-2',
        authorId: 'u-noor',
        x: 0.48,
        y: 0.5,
        body: 'Export preview reads cleanly. Maybe keep the slide count visible on mobile.',
        created_at: '2026-03-04T10:40:00.000Z',
      },
      {
        id: 'c-shotnotes-1',
        screenshotId: 's-shotnotes-1',
        authorId: 'u-dev',
        x: 0.71,
        y: 0.28,
        body: 'Pin marker is subtle enough; bump contrast slightly on hover.',
        created_at: '2026-03-20T09:50:00.000Z',
      },
      {
        id: 'c-tracelog-1',
        screenshotId: 's-tracelog-1',
        authorId: 'u-maya',
        x: 0.58,
        y: 0.62,
        body: 'This is the spot where a compact review pane would help most.',
        created_at: '2026-02-24T16:15:00.000Z',
      },
    ],
    boardPosts: [
      {
        id: 'b-promptdeck',
        authorId: 'u-maya',
        title: 'Pair on PromptDeck exports',
        description:
          'Looking for someone with export pipeline experience to help shape PDF and slide exports, plus a reviewable diff of generated changes.',
        projectId: 'p-promptdeck',
        status: 'open',
        created_at: '2026-03-07T14:40:00.000Z',
      },
      {
        id: 'b-tracelog',
        authorId: 'u-dev',
        title: 'Looking for a co-builder on Trace Log',
        description:
          'I want to turn the run timeline into a calm review pane with keyboard-first navigation. Happy to pair on prompt diffs and filtering.',
        projectId: 'p-tracelog',
        status: 'open',
        created_at: '2026-03-05T10:15:00.000Z',
      },
      {
        id: 'b-runbook',
        authorId: 'u-noor',
        title: 'Co-build a release checklist runner',
        description:
          'Runbook needs a second pair of hands on incident follow-up templates and a clear empty state for new teams.',
        projectId: 'p-runbook',
        status: 'open',
        created_at: '2026-03-11T09:25:00.000Z',
      },
      {
        id: 'b-shotnotes-closed',
        authorId: 'u-maya',
        title: 'Feedback on Shot Notes pin interactions',
        description: 'Got great notes on hover states and pin placement. This one is wrapped up.',
        projectId: 'p-shotnotes',
        status: 'closed',
        created_at: '2026-02-26T16:10:00.000Z',
      },
    ],
    joinRequests: [
      {
        id: 'r-promptdeck-dev',
        postId: 'b-promptdeck',
        requesterId: 'u-dev',
        message: 'I have shipped a few export pipelines and can help with PDF edge cases.',
        status: 'pending',
        created_at: '2026-03-08T09:10:00.000Z',
      },
      {
        id: 'r-promptdeck-noor',
        postId: 'b-promptdeck',
        requesterId: 'u-noor',
        message: 'Happy to test exports on mobile and collect a few real decks.',
        status: 'pending',
        created_at: '2026-03-08T13:25:00.000Z',
      },
      {
        id: 'r-tracelog-maya',
        postId: 'b-tracelog',
        requesterId: 'u-maya',
        message: 'I can help with the review pane and keyboard flows.',
        status: 'pending',
        created_at: '2026-03-06T11:30:00.000Z',
      },
      {
        id: 'r-shotnotes-dev',
        postId: 'b-shotnotes-closed',
        requesterId: 'u-dev',
        message: 'Glad to try the new pin interaction on a review pass.',
        status: 'accepted',
        created_at: '2026-02-27T10:00:00.000Z',
      },
      {
        id: 'r-shotnotes-noor',
        postId: 'b-shotnotes-closed',
        requesterId: 'u-noor',
        message: 'Could test keyboard-only placement if useful.',
        status: 'rejected',
        created_at: '2026-02-27T12:05:00.000Z',
      },
    ],
  }
}
