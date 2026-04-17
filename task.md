# Lam3a (لمعة) — Development Task Tracker

> **Workflow:** After completing each task, mark it `[x]` here and update the Progress section in `.claude/CLAUDE.MD`.

---

## Phase 1 — MVP (Months 1–3)

### Backend API
- [x] Project setup (repo, CI/CD with GitHub Actions, linting)
- [x] Database schema design (PostgreSQL, multi-tenant structure)
- [x] Auth system — JWT + Firebase Auth or custom
- [x] User roles & RBAC (customer, staff, owner, admin)
- [x] Tenants API (create, read, update, delete tenant/business)
- [x] Locations API (CRUD for car wash branches)
- [x] Services API (wash types, pricing, duration)
- [x] Bookings API (create, read, update, cancel, reschedule)
- [x] Availability engine (slot calculation based on capacity & staff)
- [x] Payments API integration (Paymob / Fawry / Vodafone Cash)
- [x] Basic notifications (booking confirmation emails/SMS)
- [x] File storage setup (AWS S3 or Cloudflare R2)
- [x] Error monitoring setup (Sentry)

### Business Owner Dashboard (React/Next.js)
- [x] Project setup (Next.js, Tailwind, auth flow)
- [x] Login / auth screen
- [x] Location management (add, edit, deactivate, operating hours, capacity)
- [x] Service management (define wash types, pricing, duration, add-ons)
- [x] Basic employee management (add/edit/deactivate staff, assign to location)
- [x] Settings page (business profile, logo, contact info)

### Customer Mobile App (Flutter)
- [x] Project setup (Flutter, flavors/white-labeling structure)
- [x] Sign up / login (email, phone, social auth)
- [x] Profile management (name, phone, email, photo)
- [x] Vehicle management (add/edit/remove — make, model, color, plate)
- [x] Browse available wash types and pricing
- [x] Booking flow (date, time slot, vehicle, wash type, branch)
- [x] Booking confirmation screen
- [x] Reschedule and cancel bookings
- [x] Booking history screen
- [x] In-app payments (card, Vodafone Cash, Fawry)
- [x] Cash payment option
- [x] Payment history & receipts

### Basic SaaS Admin Panel (React/Next.js)
- [x] Project setup
- [x] Tenant list view (all registered businesses)
- [x] Tenant approve / suspend / delete
- [x] View tenant details (locations, staff count, plan)

---

## Phase 2 — Core Features (Months 4–5)

### Staff Mobile App (Flutter)
- [x] Project setup
- [x] Login with staff credentials (PIN-based quick login for shared devices)
- [x] Daily queue view (today's bookings)
- [x] Walk-in queue management
- [x] Assign jobs to self / view assigned jobs
- [x] Job status update (Pending → In Progress → Completed)
- [x] Log wash start and end time
- [x] Add notes / photos to jobs (damage documentation)
- [x] Flag issues to business owner
- [x] Clock in / clock out
- [x] View personal work schedule
- [x] Request time off
- [x] View personal earnings summary (daily/weekly/monthly)
- [x] View tips received
- [x] Notifications (new job, schedule changes, management messages)

### Loyalty Program
- [x] Points system backend (earn per wash, configurable per owner)
- [x] Loyalty tier logic (Bronze, Silver, Gold, Platinum thresholds)
- [x] Redeem points for free washes or discounts
- [x] Points history and transaction log (backend + API)
- [x] Customer app: loyalty points balance screen
- [x] Customer app: redeem points in booking flow
- [x] Customer app: points history screen
- [x] Owner dashboard: loyalty program configuration (points per wash, tiers, rewards)
- [x] Owner dashboard: promotional campaigns (e.g., double points weekends)

### Owner Dashboard — Financial & Analytics
- [x] Revenue dashboard (daily, weekly, monthly, yearly)
- [x] Revenue breakdown by location, service, and staff
- [x] Payment transaction logs
- [x] Profit and loss summary
- [x] Export reports (CSV, PDF)
- [x] Cars washed per period (per location)
- [x] Average revenue per car
- [x] Peak hours analysis
- [x] Staff performance metrics (cars washed, avg time, ratings)
- [x] Customer retention rate chart
- [x] Loyalty program effectiveness report

### Push Notifications
- [ ] Firebase Cloud Messaging (FCM) setup
- [ ] Booking reminders
- [ ] Wash status updates (in progress, ready for pickup)
- [ ] Promotional offers & loyalty milestones (customer)
- [ ] New job assignment notifications (staff)
- [ ] Schedule change notifications (staff)

---

## Phase 3 — Growth Features (Months 6–7)

### Subscription & Billing System
- [ ] Subscription plan definitions (Free, Starter, Professional, Enterprise)
- [ ] Feature gating engine (max locations, max staff, analytics access)
- [ ] Tenant billing history
- [ ] Handle upgrades, downgrades, cancellations
- [ ] Admin dashboard: subscription revenue overview

### Advanced Owner Dashboard Features
- [ ] Customer directory (contact info, vehicle details)
- [ ] Customer wash history view
- [ ] Loyalty points manual adjustment
- [ ] Customer segments and tags
- [ ] Booking calendar view (daily, weekly, monthly)
- [ ] Manual booking creation for walk-ins
- [ ] Employee attendance logs view
- [ ] Staff schedule and shift management
- [ ] Salary management (base salary, bonuses, deductions)
- [ ] Payroll reports

### Ratings & Reviews
- [ ] Backend: ratings model (1–5 stars, written reviews)
- [ ] Customer app: rate completed washes
- [ ] Customer app: leave written reviews
- [ ] Customer app: view location ratings
- [ ] Owner dashboard: view ratings and reviews per location

### SaaS Admin Panel — Advanced
- [ ] Platform analytics dashboard (total tenants, active, churned)
- [ ] Total bookings across the platform
- [ ] Platform revenue dashboard
- [ ] Growth metrics (MRR, ARR, churn rate)
- [ ] Tenant support tickets system
- [ ] Broadcast announcements to tenants
- [ ] System status and maintenance notices

---

## Phase 4 — Scale & Polish (Months 8+)

### Localization
- [ ] Arabic + English translations for all strings (backend + apps + dashboard)
- [ ] RTL layout support for Arabic (Flutter + web)
- [ ] Language switcher in all apps and dashboards
- [ ] All notifications and emails in both languages

### Multi-Currency & Timezone
- [ ] Multi-currency support
- [ ] Timezone-aware scheduling

### Custom Branding
- [ ] Per-tenant branding configuration (logo, colors, app name)
- [ ] White-label customer app build pipeline

### Enterprise & API
- [ ] API access for enterprise clients (API keys, docs)

### SaaS Admin — System Config
- [ ] Payment gateway settings management
- [ ] Feature flags (enable/disable features globally)
- [ ] App version management
- [ ] Terms of service and privacy policy management

### Performance & Infrastructure
- [ ] Load testing (target: 10,000+ concurrent users, <500ms API response)
- [ ] CDN setup for static assets
- [ ] Horizontal scaling configuration
- [ ] Automated daily database backups
- [ ] Disaster recovery plan documentation

### Marketing & Onboarding
- [ ] Marketing website
- [ ] Tenant onboarding flow (guided setup wizard)

---

## Decisions Log

> Record answers to open questions from the PRD as they are decided. Update `.claude/CLAUDE.MD` accordingly.

- [ ] **Payment provider:** Paymob vs Fawry as primary integration?
- [ ] **Walk-in queue:** Will the customer app support joining the walk-in queue in real time?
- [ ] **App model:** One app with business-specific login, or separate custom-branded apps per business?
- [ ] **Corporate accounts:** Support for fleet/corporate accounts (e.g., taxi companies)?
- [ ] **Hardware integration:** Receipt printers, barcode scanners?
- [ ] **Referral program:** Should customers earn bonus loyalty points via referral codes?
