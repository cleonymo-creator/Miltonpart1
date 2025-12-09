# Paradise Lost Homework App (v4.2)

A single-page React application for Year 13 students with AI-powered grading, anti-cheating, and a teacher dashboard with AI class overview.

## Features
- **20 Questions:** 16 MCQ/TF, 4 AI-graded Short Answer.
- **Mastery Learning:** Supplementary questions trigger on incorrect answers.
- **Persistence:** Saves progress to Netlify Blobs (server-side).
- **Teacher Dashboard:** - View all submissions.
  - View live in-progress students.
  - **AI Overview:** Select students to generate a class performance summary.

## Setup & Deployment (Netlify)

### Option 1: Git (Recommended)
1. Push this folder to a GitHub repo.
2. Import to Netlify.
3. Add Environment Variable: `ANTHROPIC_API_KEY`.
4. Deploy.

### Option 2: Drag & Drop
1. Zip this folder.
2. Drag into Netlify sites.
3. **Crucial:** You must manually set these environment variables in Site Settings:
   - `ANTHROPIC_API_KEY`: Your Claude API key.
   - `NETLIFY_SITE_ID`: Found in Site Settings > General.
   - `NETLIFY_BLOBS_TOKEN`: Generate a Personal Access Token in User Settings.
4. Redeploy (Trigger deploy) after setting variables.

## Teacher Password
The default password is `teacher_milton`. Change this in `index.html` `CONFIG` object if needed.