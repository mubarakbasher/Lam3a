import { AppDataSource } from './data-source';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, UserStatus } from '../modules/users/user.entity';
import { Tenant, TenantStatus, SubscriptionPlan } from '../modules/tenants/tenant.entity';

async function seed() {
  await AppDataSource.initialize();
  console.log('Connected to database');

  const userRepo = AppDataSource.getRepository(User);
  const tenantRepo = AppDataSource.getRepository(Tenant);

  // ── 1. SaaS Admin ────────────────────────────────────────────────────────────
  const existingAdmin = await userRepo.findOne({ where: { email: 'admin@lam3a.com' } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('Admin@1234', 12);
    await userRepo.save(
      userRepo.create({
        firstName: 'SaaS',
        lastName: 'Admin',
        email: 'admin@lam3a.com',
        phone: '+201000000000',
        passwordHash,
        role: UserRole.SAAS_ADMIN,
        status: UserStatus.ACTIVE,
      }),
    );
    console.log('✔  SaaS Admin created   admin@lam3a.com / Admin@1234');
  } else {
    console.log('–  SaaS Admin already exists, skipping');
  }

  // ── 2. Demo Tenant ───────────────────────────────────────────────────────────
  let tenant = await tenantRepo.findOne({ where: { slug: 'sparkle-wash' } });
  if (!tenant) {
    tenant = await tenantRepo.save(
      tenantRepo.create({
        businessName: 'Sparkle Wash',
        slug: 'sparkle-wash',
        phone: '+201100000001',
        email: 'owner@sparklewash.com',
        address: 'Cairo, Egypt',
        status: TenantStatus.ACTIVE,
        subscriptionPlan: SubscriptionPlan.STARTER,
      }),
    );
    console.log('✔  Demo Tenant created   Sparkle Wash');
  } else {
    console.log('–  Demo Tenant already exists, skipping');
  }

  // ── 3. Business Owner ────────────────────────────────────────────────────────
  const existingOwner = await userRepo.findOne({ where: { email: 'owner@sparklewash.com' } });
  if (!existingOwner) {
    const passwordHash = await bcrypt.hash('Owner@1234', 12);
    await userRepo.save(
      userRepo.create({
        firstName: 'Ahmed',
        lastName: 'Owner',
        email: 'owner@sparklewash.com',
        phone: '+201100000001',
        passwordHash,
        role: UserRole.OWNER,
        status: UserStatus.ACTIVE,
        tenantId: tenant.id,
      }),
    );
    console.log('✔  Business Owner created  owner@sparklewash.com / Owner@1234');
  } else {
    console.log('–  Business Owner already exists, skipping');
  }

  // ── 4. Staff Member ──────────────────────────────────────────────────────────
  const existingStaff = await userRepo.findOne({ where: { email: 'staff@sparklewash.com' } });
  if (!existingStaff) {
    const passwordHash = await bcrypt.hash('Staff@1234', 12);
    await userRepo.save(
      userRepo.create({
        firstName: 'Mohamed',
        lastName: 'Staff',
        email: 'staff@sparklewash.com',
        phone: '+201200000002',
        passwordHash,
        role: UserRole.STAFF,
        status: UserStatus.ACTIVE,
        tenantId: tenant.id,
      }),
    );
    console.log('✔  Staff Member created   staff@sparklewash.com / Staff@1234');
  } else {
    console.log('–  Staff Member already exists, skipping');
  }

  // ── 5. Customer ──────────────────────────────────────────────────────────────
  const existingCustomer = await userRepo.findOne({ where: { email: 'customer@example.com' } });
  if (!existingCustomer) {
    const passwordHash = await bcrypt.hash('Customer@1234', 12);
    await userRepo.save(
      userRepo.create({
        firstName: 'Sara',
        lastName: 'Customer',
        email: 'customer@example.com',
        phone: '+201300000003',
        passwordHash,
        role: UserRole.CUSTOMER,
        status: UserStatus.ACTIVE,
        tenantId: tenant.id,
      }),
    );
    console.log('✔  Customer created       customer@example.com / Customer@1234');
  } else {
    console.log('–  Customer already exists, skipping');
  }

  await AppDataSource.destroy();
  console.log('\nSeed complete.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
