/**
 * Script de seed: crea el usuario super administrador inicial y la primera empresa de demostración.
 * Ejecutar con: npm run seed
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { users, companies } from './schema';
import { eq } from 'drizzle-orm';

async function seed() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema: { users, companies } });

  const email = 'miguelguevara190@gmail.com';
  const plainPassword = 'Temporal.123';

  console.log('⏳ Ejecutando seed...');

  // 1. Crear el usuario Super Admin
  const existingAdmin = await db.select().from(users).where(eq(users.email, email));
  if (existingAdmin.length === 0) {
    const passwordHash = await bcrypt.hash(plainPassword, 12);
    await db.insert(users).values({
      name: 'Miguel Guevara (SaaS Admin)',
      email,
      password: passwordHash,
      role: 'system_admin',
      companyId: null,
      isActive: true,
      requirePasswordChange: true,
    });
    console.log(`✅ Usuario Super Admin creado: ${email}`);
  } else {
    // Actualizar a system_admin si ya existía como admin
    const passwordHash = await bcrypt.hash(plainPassword, 12);
    await db.update(users).set({ 
      role: 'system_admin', 
      companyId: null,
      password: passwordHash,
      requirePasswordChange: true 
    }).where(eq(users.email, email));
    console.log(`✅ Usuario Super Admin actualizado: ${email}`);
  }

  // 2. Crear una empresa de prueba (Tenant A)
  const companyName = 'Demo Company S.A.';
  const existingCompany = await db.select().from(companies).where(eq(companies.name, companyName));
  
  let companyId;
  if (existingCompany.length === 0) {
    const newCompany = await db.insert(companies).values({
      name: companyName,
      isActive: true,
    }).returning({ id: companies.id });
    
    companyId = newCompany[0].id;
    console.log(`✅ Empresa de demostración creada: ${companyName}`);
  } else {
    companyId = existingCompany[0].id;
    console.log(`✅ Empresa de demostración ya existe: ${companyName}`);
  }

  // 3. Crear un admin para la empresa de prueba
  const tenantEmail = 'equiporedes190@gmail.com';

  const existingTenant = await db.select().from(users).where(eq(users.email, tenantEmail));
  
  const tenantHash = await bcrypt.hash('Temporal.123', 12);
  if (existingTenant.length === 0) {
    await db.insert(users).values({
      name: 'Admin Demo',
      email: tenantEmail,
      password: tenantHash,
      role: 'admin',
      companyId: companyId,
      isActive: true,
      requirePasswordChange: true,
    });
    console.log(`✅ Usuario admin de empresa creado: ${tenantEmail} (Pass: Temporal.123)`);
  } else {
    await db.update(users).set({
      name: 'Admin Demo',
      password: tenantHash,
      role: 'admin',
      companyId: companyId,
      isActive: true,
      requirePasswordChange: true,
    }).where(eq(users.email, tenantEmail));
    console.log(`✅ Usuario admin de empresa actualizado: ${tenantEmail}`);
  }

  // 4. Crear un agente para la empresa de prueba
  const agentEmail = 'pruebatelnew@gmail.com';
  const existingAgent = await db.select().from(users).where(eq(users.email, agentEmail));
  const agentHash = await bcrypt.hash('Temporal.123', 12);
  if (existingAgent.length === 0) {
    await db.insert(users).values({
      name: 'Agente Demo',
      email: agentEmail,
      password: agentHash,
      role: 'agent',
      companyId: companyId,
      isActive: true,
      requirePasswordChange: true,
    });
    console.log(`✅ Usuario agente de empresa creado: ${agentEmail} (Pass: Temporal.123)`);
  } else {
    await db.update(users).set({
      name: 'Agente Demo',
      password: agentHash,
      role: 'agent',
      companyId: companyId,
      isActive: true,
      requirePasswordChange: true,
    }).where(eq(users.email, agentEmail));
    console.log(`✅ Usuario agente de empresa ya existe/actualizado: ${agentEmail}`);
  }

  await pool.end();
  console.log('🎉 Seed finalizado correctamente.');
}

seed().catch((err) => {
  console.error('❌ Error en seed:', err);
  process.exit(1);
});
