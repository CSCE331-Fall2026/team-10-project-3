# [Team 10] — Panda Express POS Web App
Upgrade POS and inventory solution for Panda Express to have a locally hosted GUI with a web application that allows for authenticated logins and a dedicated user-specific rewards system.
## Live Links
- **Deployed app:** [Deployed Project URL](https://team10-frontend.onrender.com/)
- **Project board (backlog + burn-up):** [GitHub Projects URL](https://github.com/orgs/CSCE331-Fall2026/projects/11)

## Backend API reference

[Java Javadoc and Kotlin/Java API reference](https://csce331-fall2026.github.io/team-10-project-3-api-docs/)

Build the Java Javadoc and the combined Kotlin and Java reference from the repository root.

```sh
mvn -f backend/pom.xml -Papi-docs prepare-package
```

Open `backend/target/api-docs/index.html` after the build. The **Build backend API docs** workflow also provides this directory as the `backend-api-docs` artifact.

To update the live site, publish the generated contents to the root of `main` in the [docs-only repository](https://github.com/CSCE331-Fall2026/team-10-project-3-api-docs) and retain its `.nojekyll` file.

## Roles
| Name | Role |
|------|------|
| Aishwarya Paryani | Project Manager & Full-stack |
| Garrett Morris | Front-end Lead |
| Ben Frollo | Front-end Lead |
| Rylan D'Souza | Back-end Lead |
## Novel Feature
**What it is:** A customer-facing rewards system that collects points per dollar for each registered customer, relying on user authentication and order history. At certain point thresholds, customers can claim a free random gift from a spin-the-wheel system.
**Motivation:** These systems encourage customer loyalty and website engagement, all with the intention of improving customer experience and business outcomes.
## Tech Stack
- **Front-end:** React w/ TypeScript + Tailwind CSS
- **Back-end:** Java/JDBC, Kotlin/Spring Boot
- **Database:** PostgreSQL on Render
- **Hosting service:** Render
- **Authentication:** Google OAuth
