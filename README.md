# LearnHub — Learning Management System

LearnHub is a full-stack learning management system built using React, Spring Boot microservices and MySQL.

## Features

- Student, Trainer and Admin dashboards
- User registration and JWT authentication
- Role-based authorization
- Course management and enrolment
- Video lessons and PDF learning materials
- Assignment submission with PDF uploads
- Marks, feedback and learning progress tracking
- Email notifications and OTP password reset
- Responsive user interface

## Technology Stack

- Frontend: React, Vite, JavaScript, CSS
- Backend: Java 21, Spring Boot, Spring Cloud
- Database: MySQL
- Security: Spring Security, JWT
- Tools: Maven, Eureka, Postman, Git and GitHub

## Microservices Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[API Gateway]
    B --> C[User Service]
    B --> D[Course Service]
    B --> E[Enrollment Service]
    B --> F[Assignment Service]
    B --> G[Notification Service]
    B -. Discovery .-> H[Eureka Server]
    C --> I[(MySQL)]
    D --> I
    E --> I
    F --> I
```

## Getting Started

1. Install Java 21, Maven, MySQL and Node.js.
2. Create the databases required by the backend services.
3. Copy each application.example.properties file to
   application.properties and configure the required credentials.
4. Start Eureka Server, then the backend services and API Gateway.
5. Navigate to the frontend folder and run:

```bash
npm install
npm run dev
```

6. Open the local URL displayed by Vite.

## Security

Actual database passwords, email credentials and JWT secrets
are excluded from the repository. Configure these locally.

## Developer

Shrishty Kumari
