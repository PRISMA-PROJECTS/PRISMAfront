import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  companyName: text('company_name').notNull().default(''),
  documentId: text('document_id').notNull().default(''),
  phone: text('phone').notNull().default(''),
  role: text('role').notNull().default('preasociado'), // 'admin' | 'preasociado' | 'asociado'
  sipTier: text('sip_tier').notNull().default('plus'), // 'essential' | 'plus' | 'premium'
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contracts = pgTable('contracts', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id')
    .references(() => members.id, { onDelete: 'cascade' })
    .notNull(),
  folio: text('folio').notNull().unique(),
  sipTier: text('sip_tier').notNull(),
  termsSnapshot: text('terms_snapshot').notNull(),
  status: text('status').notNull().default('pendiente_firma'), // 'pendiente_firma' | 'firmado' | 'anulado'
  signatureData: text('signature_data'),
  signedByName: text('signed_by_name'),
  signedAt: timestamp('signed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const sipBenefits = pgTable('sip_benefits', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  minTier: text('min_tier').notNull(), // 'essential' | 'plus' | 'premium'
  highlightLabel: text('highlight_label').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const benefitRedemptions = pgTable('benefit_redemptions', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id')
    .references(() => members.id, { onDelete: 'cascade' })
    .notNull(),
  benefitId: integer('benefit_id')
    .references(() => sipBenefits.id, { onDelete: 'cascade' })
    .notNull(),
  status: text('status').notNull().default('solicitado'), // 'solicitado' | 'activo' | 'completado'
  requestNote: text('request_note').notNull().default(''),
  adminNote: text('admin_note').notNull().default(''),
  requestedAt: timestamp('requested_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id')
    .references(() => members.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  stage: text('stage').notNull().default('descubrimiento'), // 'descubrimiento' | 'diseno' | 'construccion' | 'entrega'
  progress: integer('progress').notNull().default(15),
  sipBenefitApplied: text('sip_benefit_applied').notNull().default(''),
  summary: text('summary').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projectMilestones = pgTable('project_milestones', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  completed: boolean('completed').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  companyName: text('company_name').notNull().default(''),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  solutionType: text('solution_type').notNull(),
  sipTier: text('sip_tier').notNull().default('Sin membresía'),
  horizon: text('horizon').notNull().default('Por definir'),
  message: text('message').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const membersRelations = relations(members, ({ many }) => ({
  contracts: many(contracts),
  benefitRedemptions: many(benefitRedemptions),
  projects: many(projects),
}));

export const contractsRelations = relations(contracts, ({ one }) => ({
  member: one(members, {
    fields: [contracts.memberId],
    references: [members.id],
  }),
}));

export const sipBenefitsRelations = relations(sipBenefits, ({ many }) => ({
  redemptions: many(benefitRedemptions),
}));

export const benefitRedemptionsRelations = relations(
  benefitRedemptions,
  ({ one }) => ({
    member: one(members, {
      fields: [benefitRedemptions.memberId],
      references: [members.id],
    }),
    benefit: one(sipBenefits, {
      fields: [benefitRedemptions.benefitId],
      references: [sipBenefits.id],
    }),
  })
);

export const projectsRelations = relations(projects, ({ one, many }) => ({
  member: one(members, {
    fields: [projects.memberId],
    references: [members.id],
  }),
  milestones: many(projectMilestones),
}));

export const projectMilestonesRelations = relations(
  projectMilestones,
  ({ one }) => ({
    project: one(projects, {
      fields: [projectMilestones.projectId],
      references: [projects.id],
    }),
  })
);
