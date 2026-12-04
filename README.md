# Pipeline Design

## Assumptions
- Project is a small application instead of a full on app with backend and front end. The main objective here is to design a good CI workflow
- We simulate deployment with echo for now. In real world scenarios, we want to push to cloud.

## Pipeline Architecture
- Please refer to the "CI_workflow_plan.drawio.png"

## Decision rationable
- Why lint and test run at the same time?
    - Neither jobs needs other results, so to reduce time, we allow lint and test to run at the same time, which saves huge amount of time.
    Build, however, requires both lint and test to be finished running. If either fails, the build step
    will not run, hence it is run AFTER both lint and test. The same is for deploy.
- Why do we cache?
    - Everytime we intall node, we have to go over the process of installing over and over again. If we already have some dependencies, in
    this case, npm, we do not want to reinstall it, as it is redundant and will cost more time, espcially when it is reinstalled multiple
    times within a workflow. To save time, we cache.
- Concurrency?
    - Concurrency is something Github use to decide what to do if a new run is made while the old one is still running. 
    Here, I use the group and cancel-in-progress tags. Group makes it so that runs with the same label cancel eachother out.
    we assign it ci-${{github.ref}} value so that pull requests make by different people does not cancel each other out.
    The cancel-in-progress tag does what it say: cancel whatever is in progress. We only want this to happen during pull request, hence the value.
- 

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
Deploy only runs on a push to `main`, and uses the `production` environment, which pauses for manual approval from required reviewers. Secrets would be stored as environment secrets on `production`, so PR runs can't read them. The demo needs none because the deploy is simulated. Approval is worth the delay for production, while a future staging environment could deploy automatically.