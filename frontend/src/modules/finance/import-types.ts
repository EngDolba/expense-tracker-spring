/** The workbook import JSON the Spring Boot API returns. */

import type { ExpenseType } from "@/modules/finance/types";

export type ImportStatus = "STAGED" | "COMMITTED" | "FAILED";

export type ImportBatch = {
  id: string;
  fileName: string;
  status: ImportStatus;
  totalRows: number;
  expenseRows: number;
  incomeRows: number;
  errorRows: number;
  mappingCount: number;
  sourceSheet: string | null;
  fileHash: string;
  committedAt: string | null;
  createdAt: string;
};

export type ParsedImportRow = {
  rowNumber: number;
  type: ExpenseType;
  amount: number;
  date: string;
  categoryPath: string[];
  recipient: string;
  note: string;
  tags: string[];
  sourceCode: string;
  errors: string[];
};

export type ImportRow = { id: string; rowNumber: number; normalized: ParsedImportRow; errors: string[] };

export type ImportDetail = { batch: ImportBatch; rows: ImportRow[] };
