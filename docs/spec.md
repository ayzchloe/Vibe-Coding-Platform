# Builder Network — v1 Spec

A place for builders to show projects, find co-builders, fork work with credit, and give pinned feedback.

## Scope

### Auth
- GitHub OAuth login only. No email/password.
- All write actions require login. Reads are public.

### Profiles & Projects
- A profile shows the user's projects.
- Each project has: name, description, demo link, repo URL, key prompts, AI tools used, screenshots.
- Users can create, edit, and delete their own projects.

### Co-build Board
- A "looking to co-build" board post has: title, description, project link (optional), status.
- Any logged-in user can post.
- Other logged-in users can send join requests to a post.
- The post owner accepts or rejects each join request. Authors cannot request to join their own post.
- A post accepts at most one accepted request; accepting one rejects the rest.

### Forks
- Any logged-in user can fork a public project.
- A fork stores a link to its parent and displays visible credit to the original project and author.
- Credit chain stays visible on forks.

### Feedback Comments
- Logged-in users can comment on a project's screenshot.
- Each comment is pinned to a position on the screenshot (x, y in 0..1) and has text.
- Comment authors can delete their own comments; project owners can also delete comments on their projects.

### Out of Scope
- No workspace feature.
- No AI agent feature.

## Data Model (core)

- `users`: id, github_id, username, avatar_url, created_at
- `projects`: id, owner_id, name, description, demo_url, repo_url, key_prompts[], ai_tools[], parent_project_id nullable, created_at, updated_at
- `screenshots`: id, project_id, image_url, created_at
- `feedback_comments`: id, screenshot_id, author_id, x, y, body, created_at
- `board_posts`: id, author_id, title, description, project_id nullable, status, created_at
- `join_requests`: id, post_id, requester_id, message, status (pending/accepted/rejected), created_at

## Rules

- All write endpoints return `401` without a valid session.
- Editing/deleting resources you do not own returns `403`.
- `accept`/`reject` on join requests is allowed only for the post owner (`403` otherwise).
- Forking shows the parent project and its author as visible credit.
