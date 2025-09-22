import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  stock: integer("stock").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const budgets = pgTable("budgets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  number: text("number").notNull().unique(),
  clientId: varchar("client_id").references(() => clients.id),
  clientName: text("client_name").notNull(),
  date: text("date").notNull(),
  value: decimal("value", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pendente"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
}).extend({
  name: z.string().trim().min(1, "Nome do produto é obrigatório"),
  category: z.enum(["eletronicos", "roupas", "casa", "livros"], {
    errorMap: () => ({ message: "Categoria deve ser selecionada" })
  }),
  price: z.preprocess(
    (val) => {
      if (typeof val === 'number') {
        return String(val);
      }
      if (typeof val === 'string') {
        let original = val.trim();
        
        // Normalize Unicode minus signs to ASCII minus
        original = original.replace(/[\u2212\u2013\u2014\u2015]/g, '-');
        
        // Remove allowed whitespace and currency symbols
        let cleaned = original.replace(/\s/g, '').replace(/[R$]/g, '');
        
        // Check for unexpected characters early (letters, symbols except -.,)
        if (/[^\d.,-]/.test(cleaned)) {
          return `INVALID_CHARS:${cleaned}`;
        }
        
        // Preserve negative sign
        const isNegative = cleaned.startsWith('-');
        
        // Handle mixed formats with strict validation
        if (cleaned.includes(',') && cleaned.includes('.')) {
          const lastComma = cleaned.lastIndexOf(',');
          const lastDot = cleaned.lastIndexOf('.');
          
          if (lastComma > lastDot) {
            // BR format: "1.234,56" - validate thousands grouping
            const beforeComma = cleaned.substring(0, lastComma);
            const afterComma = cleaned.substring(lastComma + 1);
            
            if (isNegative) {
              const withoutMinus = beforeComma.substring(1);
              if (!/^(\d{1,3}(\.\d{3})*)$/.test(withoutMinus) || afterComma.length > 2) {
                return `INVALID_BR_FORMAT:${cleaned}`;
              }
              cleaned = '-' + withoutMinus.replace(/\./g, '') + '.' + afterComma;
            } else {
              if (!/^(\d{1,3}(\.\d{3})*)$/.test(beforeComma) || afterComma.length > 2) {
                return `INVALID_BR_FORMAT:${cleaned}`;
              }
              cleaned = beforeComma.replace(/\./g, '') + '.' + afterComma;
            }
          } else {
            // EN format: "1,234.56" - validate thousands grouping
            const beforeDot = cleaned.substring(0, lastDot);
            const afterDot = cleaned.substring(lastDot + 1);
            
            if (isNegative) {
              const withoutMinus = beforeDot.substring(1);
              if (!/^(\d{1,3}(,\d{3})*)$/.test(withoutMinus) || afterDot.length > 2) {
                return `INVALID_EN_FORMAT:${cleaned}`;
              }
              cleaned = '-' + withoutMinus.replace(/,/g, '') + '.' + afterDot;
            } else {
              if (!/^(\d{1,3}(,\d{3})*)$/.test(beforeDot) || afterDot.length > 2) {
                return `INVALID_EN_FORMAT:${cleaned}`;
              }
              cleaned = beforeDot.replace(/,/g, '') + '.' + afterDot;
            }
          }
        } else if (cleaned.includes(',')) {
          // Only comma - decimal separator: "123,45" -> "123.45"
          cleaned = cleaned.replace(',', '.');
        } else if (cleaned.includes('.')) {
          // Only dots - strict handling
          const dotCount = (cleaned.match(/\./g) || []).length;
          const withoutSign = cleaned.replace(/^-/, '');
          
          if (dotCount > 1) {
            // Multiple dots - must be valid thousands: "1.234.567"
            if (!/^\d{1,3}(\.\d{3})+$/.test(withoutSign)) {
              return `INVALID_THOUSANDS:${cleaned}`;
            }
            cleaned = (isNegative ? '-' : '') + withoutSign.replace(/\./g, '');
          } else if (dotCount === 1) {
            // Single dot - check for ambiguous thousands
            if (/^\d+\.\d{3,}$/.test(withoutSign)) {
              return `AMBIGUOUS:${cleaned}`;
            }
          }
        }
        
        return cleaned;
      }
      return val;
    },
    z.string()
      .superRefine((val, ctx) => {
        if (val.startsWith('INVALID_CHARS:')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Preço contém caracteres inválidos. Use apenas números, vírgula ou ponto."
          });
          return;
        }
        
        if (val.startsWith('INVALID_BR_FORMAT:')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Formato brasileiro inválido. Use 1.234,56 para milhares com vírgula decimal."
          });
          return;
        }
        
        if (val.startsWith('INVALID_EN_FORMAT:')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Formato americano inválido. Use 1,234.56 para milhares com ponto decimal."
          });
          return;
        }
        
        if (val.startsWith('INVALID_THOUSANDS:')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Separador de milhares inválido. Use grupos de 3 dígitos: 1.234.567"
          });
          return;
        }
        
        if (val.startsWith('AMBIGUOUS:')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Formato ambíguo. Use 10,50 ou 10.50; para milhares use vírgula como 1,234.00"
          });
          return;
        }
        
        if (!/^-?\d+(\.\d{1,2})?$/.test(val)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Preço deve ter no máximo 2 casas decimais (use 10,50 ou 10.50)"
          });
          return;
        }
        
        const num = parseFloat(val);
        if (num <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Preço deve ser maior que zero"
          });
          return;
        }
        
        if (num > 99999999.99) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Preço muito alto"
          });
          return;
        }
      })
      .transform(s => parseFloat(s).toFixed(2))
  ),
  stock: z.coerce.number().int("Estoque deve ser um número inteiro").min(0, "Estoque deve ser maior ou igual a zero"),
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
});

export const insertBudgetSchema = createInsertSchema(budgets).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Budget = typeof budgets.$inferSelect;
