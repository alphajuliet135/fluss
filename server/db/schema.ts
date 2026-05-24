import { sqliteTable, text, integer, real, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql, relations } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name'),
  createdAt: text('created_at').default(sql`(current_timestamp)`),
})

export const months = sqliteTable('months', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  year: integer('year').notNull(),
  month: integer('month').notNull(),
  createdAt: text('created_at').default(sql`(current_timestamp)`),
}, (t) => ({
  uniqUserYearMonth: uniqueIndex('months_user_year_month_uniq').on(t.userId, t.year, t.month),
}))

export const lineItems = sqliteTable('line_items', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  monthId: text('month_id').notNull().references(() => months.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  category: text('category', { enum: ['income', 'savings', 'fixed', 'variable'] }).notNull(),
  label: text('label').notNull(),
  amount: real('amount').notNull(),
  provider: text('provider', { enum: ['none', 'klarna', 'paypal', 'kreditkarte'] }).notNull().default('none'),
  instalmentCurrent: integer('instalment_current'),
  instalmentTotal: integer('instalment_total'),
  note: text('note'),
  createdAt: text('created_at').default(sql`(current_timestamp)`),
})

export const usersRelations = relations(users, ({ many }) => ({
  months: many(months),
  lineItems: many(lineItems),
}))

export const monthsRelations = relations(months, ({ one, many }) => ({
  user: one(users, { fields: [months.userId], references: [users.id] }),
  lineItems: many(lineItems),
}))

export const lineItemsRelations = relations(lineItems, ({ one }) => ({
  month: one(months, { fields: [lineItems.monthId], references: [months.id] }),
  user: one(users, { fields: [lineItems.userId], references: [users.id] }),
}))
