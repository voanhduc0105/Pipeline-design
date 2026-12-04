# Pipeline Design

## Assumptions
- Project is a small application instead of a full on app with backend and front end. The main objective here is to design a good CI workflow
- We simulate deployment with echo for now. In real world scenarios, we want to push to cloud.

## Pipeline Architecture
- Please refer to the "CI_workflow_plan.drawio.png"

## Decisions rationable

### Parallelism
lint and test does not require outputs from each of its job, so they run at the same time and the pipeline finishes sooner, saving a lot of time. Build waits for both since logically you cannot build a project on broken code. In other words, if either lint or test fails, build will not run.

### Caching
I would cache npm, since we intall node, we have to go over the process of installing over and over again. If we already have some dependencies, in this case, npm, we do not want to reinstall it, as it is redundant and will cost more time, espcially when it is reinstalled multiple times within a workflow. To save time, we cache.

### Dependencies
Yes, each job runs on separate runners, and every runner has memories of nothing, including dependencies. So it is required for each jobs to first install dependencies, and do its main purpose down the line, and cache makes repeated installs faster.
To share build outputs, we use artifacts, allowing us to just download it (if it was made beforehand). In the ci pipeline, build makes an artifact for deploy to download later

### Triggers
Not exactly. Lint, test and build are ran on pull requests and push on main. Running again after a merge is useful since merges can cause errors, even if PRs passes. A push to main should be the only event to deploy, so problematic or unreviewed codes cannot reach production.
I also added something called concurrency. It is something Github use to decide what to do if a new run is made while the old one is still running.

### Failures
If lint, test or build fails, every job that depends on it is skipped, so nothing is built or deployed from broken code. The PR will show a red check and will not merge under certain scenarios.

### Deployment
We can deploy runs on pushes to main inside an environment (here i call it production), which, if enforced in settings, requires manual approval from required reviewers. Secrets would be stored in the same requirement, so it cannot be read. In this project, it is not necessary to make the deployment require manual approval since the deployment process only echoes, but in normal scenarios, approval is considered based on the results from the deployment, reject if failed and approval otherwise (also depends on the organization itself too. The approval is human made after all)

## Scenarios

### Tests now take 15 minutes. How would you reduce pipeline time?
Split the test in multiple parts, allowing them to run at the same time, which should cut down on time. If it is needed, we can make some jobs depend on others.

### The team adds a staging environment. How would the deployment flow change?
After a merge to main, the pipeline deploys the staging environment, which needs manual approval after deployment (if specified in settings > environment)

### A developer pushes several commits quickly. Should all pipeline runs execute?
No, since only the latest commit matters. Github however just runs all of the commits, wasting time. So it is needed to put concurrency to state when to cancel pipelines when a new one is requested

### Dependency installation is repeated in several jobs. Is there a better approach?
Cache already existing dependencies, so reused contents won't be download again

### A deployment fails halfway through. How would you reduce the risk of a broken environment?
Either rollback if fail or deploy on a unique version