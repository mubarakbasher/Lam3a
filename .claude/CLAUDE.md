# Product Requirements Document (PRD)
# لمعة (Lam3a) — Car Wash Management SaaS Platform

**Version:** 1.0
**Date:** March 27, 2026
**Author:** [Your Name]
**Status:** Draft

---

> **Workflow:** This is a living document. After completing each development task:
> 1. Mark the task `[x]` in `task.md`
> 2. Update the **Progress** section below with the current phase status and date
> 3. Record any resolved open questions in the **Decisions Log** in `task.md`

---

## 1. Executive Summary

Lam3a (لمعة) is a cloud-based SaaS platform designed for car wash business owners in Egypt to manage their operations end-to-end. Each business gets its own branded ecosystem consisting of four main interfaces: a **customer mobile app** (branded per business) for booking and loyalty tracking, a **staff mobile app** for daily operations, a **business owner web dashboard** for managing locations, employees, services, and analytics, and a **SaaS admin dashboard** for platform-level management. Customers book directly with a specific car wash business — this is not a marketplace.

---

## 2. Problem Statement

Car wash businesses in Egypt often rely on fragmented tools — paper logs, spreadsheets, manual scheduling, and basic POS systems — to run their operations. This leads to inefficiencies in scheduling, poor visibility into revenue and employee performance, no customer retention strategy, and difficulty scaling across multiple locations.

Lam3a solves this by providing a unified platform that digitizes every aspect of car wash operations.

---

## 3. Target Users

| User Role | Description |
|---|---|
| **Customer** | End users of a specific car wash business who book services, earn loyalty points, and manage their vehicles |
| **Staff Member** | Employees who check in cars, perform washes, and update job statuses |
| **Business Owner** | Car wash owner/manager who oversees operations, staff, finances, and analytics |
| **SaaS Admin** | Platform owner (you) who manages all tenants, billing, and platform health |

---

## 4. Platform Architecture Overview

### 4.1 Interfaces

- **Customer Mobile App** — iOS & Android
- **Staff Mobile App** — iOS & Android
- **Business Owner Dashboard** — Web application (responsive)
- **SaaS Admin Dashboard** — Web application

### 4.2 Backend

- RESTful API (or GraphQL)
- Multi-tenant architecture (each car wash business is a tenant)
- Centralized database with tenant isolation
- Real-time notifications (push + in-app)
- Payment gateway integration

---

## 5. Feature Requirements

### 5.1 Customer Mobile App

#### 5.1.1 Authentication & Profile
- Sign up / login (email, phone, social auth)
- Profile management (name, phone, email, profile photo)
- Vehicle management (add/edit/remove vehicles — make, model, color, plate number)

#### 5.1.2 Booking
- View available wash types and pricing for the car wash business
- Select date, time slot, vehicle, and wash type
- Select branch/location (if the business has multiple)
- Real-time availability based on location capacity and staff schedules
- Booking confirmation with estimated duration
- Reschedule or cancel bookings
- Booking history

#### 5.1.3 Loyalty Program
- View current loyalty points balance
- Points earned per wash (configurable by business owner)
- Redeem points for free washes or discounts
- Loyalty tier system (e.g., Bronze, Silver, Gold, Platinum)
- Points history and transaction log

#### 5.1.4 Payments
- In-app payment (card, Vodafone Cash, Fawry, mobile wallets)
- Cash payment option (staff confirms cash received on their app, booking marked as paid)
- Payment history and receipts
- Tip option for staff

#### 5.1.5 Notifications
- Booking reminders
- Wash status updates (in progress, ready for pickup)
- Promotional offers and loyalty milestones
- Push notifications + in-app notifications

#### 5.1.6 Ratings & Reviews
- Rate completed washes (1–5 stars)
- Leave written reviews
- View location ratings

---

### 5.2 Staff Mobile App

#### 5.2.1 Authentication
- Login with staff credentials (provided by business owner)
- PIN-based quick login for shared devices

#### 5.2.2 Daily Queue
- View today's scheduled bookings
- Walk-in queue management
- Assign jobs to self or view assigned jobs

#### 5.2.3 Job Management
- Update job status (Pending → In Progress → Completed)
- Log wash start and end time
- Add notes or photos (e.g., pre-existing damage documentation)
- Flag issues to the business owner

#### 5.2.4 Attendance & Schedule
- Clock in / clock out
- View personal work schedule
- Request time off

#### 5.2.5 Earnings
- View personal earnings summary (daily, weekly, monthly)
- View tips received
- Salary breakdown visibility (if enabled by owner)

#### 5.2.6 Notifications
- New job assignments
- Schedule changes
- Messages from management

---

### 5.3 Business Owner Dashboard (Web)

#### 5.3.1 Location Management
- Add / edit / deactivate car wash locations
- Set operating hours per location
- Set daily car capacity per location
- Location address and map pin

#### 5.3.2 Service Management
- Define wash types (e.g., Basic, Premium, Full Detail, Interior Only)
- Set pricing per wash type per location
- Set estimated duration per wash type
- Enable/disable services per location
- Add-on services (e.g., air freshener, tire shine, ceramic coating)

#### 5.3.3 Employee Management
- Add / edit / deactivate staff members
- Assign staff to locations
- Set roles and permissions (manager, washer, cashier)
- View attendance logs (clock in/out)
- Manage staff schedules and shifts
- Salary management (base salary, bonuses, deductions)
- Payroll reports

#### 5.3.4 Booking Management
- View all bookings across locations (filterable by date, location, status)
- Manual booking creation (walk-ins)
- Reschedule or cancel bookings
- Booking calendar view (daily, weekly, monthly)

#### 5.3.5 Customer Management
- Customer directory with contact info and vehicle details
- Customer wash history
- Loyalty points management (manual adjustments)
- Customer segments and tags

#### 5.3.6 Loyalty Program Configuration
- Set points per wash type
- Define loyalty tiers and thresholds
- Configure rewards and redemption rules
- Create promotional campaigns (e.g., double points weekends)

#### 5.3.7 Financial Overview
- Revenue dashboard (daily, weekly, monthly, yearly)
- Revenue breakdown by location, service type, and staff member
- Expense tracking
- Payment transaction logs
- Profit and loss summary
- Export reports (CSV, PDF)

#### 5.3.8 Analytics & Reports
- Cars washed per day/week/month (per location)
- Average revenue per car
- Peak hours analysis
- Staff performance metrics (cars washed, avg time, ratings)
- Customer retention rate
- Loyalty program effectiveness

#### 5.3.9 Settings
- Business profile (name, logo, contact info)
- Notification preferences
- Payment gateway configuration
- Tax settings
- Branding/customization for customer-facing app

---

### 5.4 SaaS Admin Dashboard

#### 5.4.1 Tenant Management
- View all registered businesses (tenants)
- Approve / suspend / delete tenants
- View tenant details (locations, staff count, subscription plan)

#### 5.4.2 Subscription & Billing
- Define subscription plans (Free, Starter, Professional, Enterprise)
- Feature gating per plan (e.g., max locations, max staff, analytics access)
- Billing history per tenant
- Revenue from subscriptions
- Handle upgrades, downgrades, cancellations

#### 5.4.3 Platform Analytics
- Total tenants, active tenants, churned tenants
- Total bookings across the platform
- Platform revenue dashboard
- Growth metrics (MRR, ARR, churn rate)

#### 5.4.4 Support & Communication
- Tenant support tickets
- Broadcast announcements to tenants
- System status and maintenance notices

#### 5.4.5 System Configuration
- Manage payment gateway settings
- Feature flags (enable/disable features globally)
- App version management
- Terms of service and privacy policy updates

---

## 6. Subscription Plans (Suggested)

| Feature | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| Locations | 1 | Up to 3 | Up to 10 | Unlimited |
| Staff Members | 3 | 10 | 50 | Unlimited |
| Bookings/month | 100 | 500 | Unlimited | Unlimited |
| Loyalty Program | Basic | Full | Full | Full |
| Analytics | Basic | Standard | Advanced | Advanced + Custom |
| Payroll Management | No | Yes | Yes | Yes |
| Priority Support | No | No | Yes | Yes |
| Custom Branding | No | No | Yes | Yes |
| API Access | No | No | No | Yes |

---

## 7. Non-Functional Requirements

### 7.1 Performance
- API response time under 500ms for 95% of requests
- Support for 10,000+ concurrent users
- Real-time booking updates with less than 2 second latency

### 7.2 Security
- HTTPS everywhere
- JWT-based authentication
- Role-based access control (RBAC)
- Data encryption at rest and in transit
- GDPR-compliant data handling
- Regular security audits

### 7.3 Scalability
- Horizontal scaling for API servers
- Database sharding or partitioning per tenant if needed
- CDN for static assets

### 7.4 Availability
- 99.9% uptime SLA
- Automated backups (daily)
- Disaster recovery plan

### 7.5 Localization
- **Languages:** Arabic and English (full support across all interfaces)
- RTL (right-to-left) layout support for Arabic
- Language switcher in all apps and dashboards
- All content, notifications, and emails available in both languages
- Multi-currency support
- Timezone-aware scheduling

---

## 8. Suggested Tech Stack

| Layer | Technology |
|---|---|
| **Customer App** | Flutter (cross-platform — iOS & Android) |
| **Staff App** | Flutter (cross-platform — iOS & Android) |
| **Owner Dashboard** | React.js or Next.js |
| **SaaS Admin Dashboard** | React.js or Next.js |
| **Backend API** | Node.js (Express/NestJS) or Python (Django/FastAPI) |
| **Database** | PostgreSQL (primary) + Redis (caching) |
| **Authentication** | Firebase Auth or Auth0 or custom JWT |
| **File Storage** | AWS S3 or Cloudflare R2 |
| **Payments** | Paymob, Fawry, Vodafone Cash, or Stripe Egypt |
| **Push Notifications** | Firebase Cloud Messaging (FCM) |
| **Hosting** | AWS, GCP, or Vercel + Railway |
| **CI/CD** | GitHub Actions |
| **Monitoring** | Sentry (errors) + Grafana (metrics) |

---

## 9. Development Phases

### Phase 1 — MVP (Months 1–3)
- Business owner dashboard: location, service, and basic employee management
- Customer mobile app: registration, vehicle management, booking, and payments
- Backend API: auth, bookings, services, basic notifications
- Basic SaaS admin panel

### Phase 2 — Core Features (Months 4–5)
- Staff mobile app: queue management, job tracking, clock in/out
- Loyalty program (customer earning and redemption)
- Owner dashboard: financial reports and analytics
- Push notifications

### Phase 3 — Growth Features (Months 6–7)
- Subscription billing system for tenants
- Advanced analytics and reporting
- Payroll and salary management
- Customer ratings and reviews
- Promotional campaigns

### Phase 4 — Scale & Polish (Months 8+)
- Arabic and English full localization with RTL support
- Multi-currency support
- Custom branding per tenant
- API access for enterprise clients
- Performance optimization
- Marketing website and onboarding flow

---

## 10. Success Metrics

- **Tenant acquisition:** 50 car wash businesses onboarded in year 1
- **Customer engagement:** 70% of bookings made through the app (vs. walk-ins)
- **Retention:** Less than 5% monthly tenant churn
- **Revenue:** Break-even by month 12
- **NPS:** Net Promoter Score above 40

---

## 11. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Low adoption by car wash owners | High | Offer a free tier; provide onboarding support |
| Payment integration issues | High | Use established providers (Stripe); thorough testing |
| Scope creep | Medium | Strict adherence to phased development |
| Data security breach | Critical | Security audits, encryption, access controls |
| Competition from existing POS systems | Medium | Differentiate with loyalty, mobile booking, and multi-location support |

---

## 12. Open Questions

- Will Paymob or Fawry be the primary payment integration?
- Will the customer app support walk-in queue joining (not just advance booking)?
- Should each business get a custom-branded version of the customer app, or one app with business-specific login?
- Is there a need for fleet/corporate accounts (e.g., taxi companies)?
- Will you support hardware integration (receipt printers, barcode scanners)?
- Should customers be able to share referral codes to earn bonus loyalty points?

---

---

## 13. Progress

> Update this table after each development task is completed. See `task.md` for the full task checklist.

| Phase | Status | Last Updated |
|---|---|---|
| Phase 1 — MVP (Backend, Owner Dashboard, Customer App, Basic Admin) | Complete | 2026-03-28 |
| Phase 2 — Core Features (Staff App, Loyalty, Finance/Analytics, Push Notifications) | Not Started | — |
| Phase 3 — Growth Features (Billing, Advanced Dashboard, Ratings, Admin Analytics) | Not Started | — |
| Phase 4 — Scale & Polish (Localization, Branding, Enterprise API, Performance) | Not Started | — |

---

*This document is a living reference. Update it as decisions are made and requirements evolve.*