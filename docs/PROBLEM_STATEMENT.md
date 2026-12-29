# CareerPulse – AI-Powered Job Tracking Platform

## Problem & target user

College students and recent graduates struggle to manage job applications, eligibility requirements, recruitment statuses, and deadlines across multiple job portals and company websites. Existing job platforms primarily focus on job discovery, while students still need a centralized way to track applications according to their graduation batch, CGPA eligibility, and recruitment deadlines. CareerPulse aims to provide a placement-focused application tracker while ensuring reliable availability during peak placement periods.

## Need & evidence

Students often depend on multiple job portals, company career pages, spreadsheets, and personal notes to manage recruitment activities, which can result in missed deadlines and lost application updates. We will conduct a survey of 25 final-year students to measure how many platforms they use, how frequently they miss deadlines, and how they currently track applications. These findings will establish the actual need for a centralized placement tracker and help us define measurable improvements.

## Scope & feasibility

We will develop a simple two-screen job application tracking application using React, Node.js, Express.js, and PostgreSQL, and focus primarily on its reliable deployment and operation. Docker and Docker Compose will containerize the services, Nginx will handle reverse proxy routing, and GitHub Actions will automate CI testing. We will implement application health checks, centralized logs, service monitoring, and a documented rollback runbook, followed by deployment and recovery drills. Job listings will be entered manually or obtained through authorized APIs and permitted sources without scraping restricted websites. Testing will use only fake student profiles and mock resumes, ensuring that no real personal information is stored.