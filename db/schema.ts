import {sqliteTable,text,integer,index} from 'drizzle-orm/sqlite-core';
export const documents=sqliteTable('documents',{
 id:text('id').primaryKey(),owner:text('owner').notNull(),name:text('name').notNull(),kind:text('kind').notNull(),content:text('content').notNull(),bytes:integer('bytes').notNull(),created:text('created').notNull(),sample:integer('sample').notNull().default(0)
},t=>[index('documents_owner').on(t.owner)]);
export const runs=sqliteTable('runs',{
 id:text('id').primaryKey(),owner:text('owner').notNull(),title:text('title').notNull(),mode:text('mode').notNull(),status:text('status').notNull(),created:text('created').notNull(),updated:text('updated').notNull(),payload:text('payload').notNull(),step:integer('step').notNull().default(0),lease:text('lease'),leaseUntil:integer('lease_until').notNull().default(0)
},t=>[index('runs_owner').on(t.owner)]);
export const actions=sqliteTable('actions',{
 id:text('id').primaryKey(),owner:text('owner').notNull(),runId:text('run_id').notNull(),title:text('title').notNull(),description:text('description').notNull(),status:text('status').notNull().default('pending'),created:text('created').notNull(),decided:text('decided')
},t=>[index('actions_owner').on(t.owner)]);
export const tasks=sqliteTable('tasks',{
 id:text('id').primaryKey(),owner:text('owner').notNull(),actionId:text('action_id').notNull().unique(),runId:text('run_id').notNull(),title:text('title').notNull(),description:text('description').notNull(),status:text('status').notNull().default('open'),created:text('created').notNull(),updated:text('updated').notNull()
},t=>[index('tasks_owner').on(t.owner)]);
export const audit=sqliteTable('audit',{
 id:text('id').primaryKey(),owner:text('owner').notNull(),kind:text('kind').notNull(),entityId:text('entity_id').notNull(),details:text('details').notNull(),created:text('created').notNull()
},t=>[index('audit_owner').on(t.owner)]);
