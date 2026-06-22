# AI-Powered Interview Platform

Enterprise-grade interview platform with AI-driven resume analysis, dynamic question generation, multi-round interviews, coding challenges, and comprehensive evaluation reports.

## Architecture Overview

```
interview-platform/
├── backend/          # Spring Boot 3.x Java 21
├── frontend/         # Angular 20
├── database/         # PostgreSQL scripts
├── docker/           # Docker & Kubernetes configs
└── docs/             # API documentation
```

## Quick Start

### Prerequisites
- Java 21+
- Node.js 20+
- PostgreSQL 15+
- Docker & Docker Compose

### Run with Docker
```bash
docker-compose up -d
```

### Run Manually
```bash
# Backend
cd backend && mvn spring-boot:run

# Frontend
cd frontend && npm install && ng serve
```

## Features
- Resume Upload & AI Analysis
- Dynamic Interview Question Generation
- Multi-Round Interviews (HR, Technical, Coding, Behavioral)
- Online Code Editor with Execution
- Voice Interview (TTS + STT)
- Comprehensive Scoring & Reports
- Admin & Candidate Dashboards
- JWT Authentication
- Swagger API Docs at /swagger-ui.html
