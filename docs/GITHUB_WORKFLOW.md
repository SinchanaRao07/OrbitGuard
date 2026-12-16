# Two-person GitHub workflow

## One-time setup (both people)
1. Person 1 creates a GitHub repository named `orbitguard`.
2. Add Person 2 as a collaborator (Settings → Collaborators).
3. Both clone the repository:
   `git clone https://github.com/OWNER/orbitguard.git`
4. Both configure identity:
   `git config user.name "Your Name"`
   `git config user.email "you@example.com"`

## Branch and hand-off rule
Use one branch per set. Only the set owner works on that set branch.
Never have both people edit the same branch simultaneously.

### Before starting a set
```bash
git switch main
git pull origin main
git switch -c set-1-dashboard
```
Use the matching branch name for each set:
- `set-1-dashboard`
- `set-2-orbit-view`
- `set-3-ai-chat-ui`
- `set-4-backend-data`
- `set-5-risk-ai`
- `set-6-autonomous-integration`

### During work
Commit small logical changes:
```bash
git add .
git commit -m "feat(frontend): build mission dashboard shell"
```
Push the branch:
```bash
git push -u origin set-1-dashboard
```

### Review and merge
1. Open GitHub → Pull requests → New pull request.
2. Base: `main`; compare: the current set branch.
3. The other teammate reviews the changed files and tests the app.
4. Fix review comments, push again.
5. Merge the PR into `main` (Squash and merge is recommended).
6. Delete the merged branch.

### Exact hand-off sequence
For each set, the owner pushes a branch and opens a PR. The other person pulls the updated `main` only after the PR is merged.

After merge, the next set owner runs:
```bash
git switch main
git pull origin main
git switch -c set-2-orbit-view
```
Repeat for all six sets. This prevents one person from pulling unfinished work from the other.

## Suggested commit messages
- Set 1: `feat(frontend): build responsive mission dashboard`
- Set 2: `feat(visualization): add interactive orbital scene`
- Set 3: `feat(frontend): add AI assistant and API integration`
- Set 4: `feat(backend): add orbital data and sensor APIs`
- Set 5: `feat(ai): add conjunction risk and decision support`
- Set 6: `feat(simulation): add autonomous maneuver workflow`

## If both need to work at the same time
Create separate feature branches from the latest `main`, avoid editing the same files, and merge through PRs. Do not force-push shared branches. If a merge conflict occurs, stop and resolve it together rather than overwriting either person's work.
