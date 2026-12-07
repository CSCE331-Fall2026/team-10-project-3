---
title: Home
nav_order: 1
---

# Team10 System Documentation

A full-stack food-ordering system (Panda Express–style) with a React/TypeScript
customer-facing frontend and a Spring Boot REST backend.

**Live deployments**

| Component | URL |
|---|---|
| Frontend | <https://team10-frontend.onrender.com> |
| Backend  | <https://team10-backend-gisp.onrender.com> |

---

## Contents

### Code documentation

| Page | Contents |
|---|---|
| [Backend Reference](./docs-backend.md) | Controllers, services, models, repositories, auth |
| [Frontend Reference](./docs-frontend.md) | Checkout flow, local cart, pricing, API layer |

### Customer view

Early designs for screens from the customer-facing ordering flow, in order.

| Screen | File |
|---|---|
| Landing | [Landing.pdf](./customer-view/Landing.pdf) |
| Pick Bundle | [PickBundle.pdf](./customer-view/PickBundle.pdf) |
| Pick Entrée | [PickEntree.pdf](./customer-view/PickEntree.pdf) |

### Style guides

Coding conventions by language. All contributions should conform to the
relevant guide.

| Language | Guide |
|---|---|
| Java | [java-style-guide.md](./style-guides/java-style-guide.md) |
| Kotlin | [kotlin-style-guide.md](./style-guides/kotlin-style-guide.md) |
| TypeScript | [typescript-styleguide.md](./style-guides/typescript-styleguide.md) |
| Python | [py-style-guide.md](./style-guides/py-style-guide.md) |
| SQL | [sql-style-guide.md](./style-guides/sql-style-guide.md) |
| HTML | [html-style-guide.md](./style-guides/html-style-guide.md) |
| CSS | [css-style-guide.md](./style-guides/css-style-guide.md) |

---

## Tech stack

- Front-end: React w/ TypeScript + Tailwind CSS
- Back-end: Java/JDBC, Kotlin/Spring Boot
- Database: PostgreSQL on Render
- Hosting service: Render
- Authentication: Google OAuth

---

## Running locally

### Backend
```
cd backend
mvn spring-boot:run
```

### Frontend
```
cd frontend
npm run dev
```