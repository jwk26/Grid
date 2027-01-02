import { z } from "zod";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";

// --- Shared ---

const INT4_MAX = 2147483647;
const idSchema = z.string().uuid();
const timestampSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const versionSchema = z.number().int().min(1).max(INT4_MAX);
const gridXSchema = z.number().int().min(0).max(GRID_COLS - 1);
const gridYSchema = z.number().int().min(0).max(GRID_ROWS - 1);

export const repositoryOperationIdSchema = idSchema;
export type RepositoryOperationId = z.infer<typeof repositoryOperationIdSchema>;

export const repositoryOperationStatusSchema = z.enum([
  "applied",
  "already_applied",
  "not_applied",
  "rejected",
  "conflict",
]);

export type RepositoryOperationStatus = z.infer<typeof repositoryOperationStatusSchema>;
type EmptyRepositoryOperationPayload = Record<never, never>;
export type RepositoryOperationCommand<
  TPayload extends object = EmptyRepositoryOperationPayload,
> = TPayload extends unknown
  ? Readonly<{ operationId: RepositoryOperationId } & Omit<TPayload, "operationId">>
  : never;
export type RepositoryOperationResult<
  TResult extends { status: RepositoryOperationStatus } = {
    status: RepositoryOperationStatus;
  },
> = TResult extends unknown
  ? Readonly<{ operationId: RepositoryOperationId } & Omit<TResult, "operationId">>
  : never;
export type UnknownRepositoryOperationOutcome = Readonly<{
  operationId: RepositoryOperationId;
  outcome: "unknown";
}>;

// --- Node ---

export const nodeSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(100),
  color: z.string().regex(/^hsl\(\d{1,3},\s*\d{1,3}%,\s*\d{1,3}%\)$/),
  icon: z.string().min(1).max(64),
  deadline: timestampSchema.nullable().default(null),
  deadlineAllDay: z.boolean().default(false),
  mtime: timestampSchema,
  createdAt: timestampSchema,
  version: versionSchema,
  parentId: idSchema.nullable().default(null),
  level: z.number().int().min(0).max(2),
  x: gridXSchema,
  y: gridYSchema,
  deletedAt: timestampSchema.nullable().default(null),
  archivedAt: timestampSchema.nullable().default(null),
  systemRole: z.enum(["inbox", "archive_view"]).nullable().default(null),
  hiddenFromGrid: z.boolean().default(false),
  pastDeadlineDismissed: z.boolean().default(false),
  favoriteOrder: z.number().int().nonnegative().nullable().default(null), // Phase 56 (R6)
});

// The place of a Favorite among the others: a number, the last of the places shown, or null to remove it.
export const favoritePlaceSchema = z
  .union([z.number().int().nonnegative(), z.object({ lastOf: z.number().int().positive() })])
  .nullable();

export const createNodeSchema = nodeSchema.omit({
  id: true,
  mtime: true,
  createdAt: true,
  version: true,
  deletedAt: true,
  archivedAt: true,
  systemRole: true,
  hiddenFromGrid: true,
  pastDeadlineDismissed: true,
  favoriteOrder: true, // written by set_favorite(); Trash and Archive clear it
});

export const updateNodeSchema = nodeSchema
  .omit({
    id: true,
    mtime: true,
    createdAt: true,
    version: true,
    deletedAt: true,
    archivedAt: true,
    systemRole: true,
    favoriteOrder: true, // written by set_favorite(); Trash and Archive clear it
  })
  .partial();

export type Node = z.infer<typeof nodeSchema>;
export type CreateNode = z.infer<typeof createNodeSchema>;
export type UpdateNode = z.infer<typeof updateNodeSchema>;

// --- Bit ---

export const bitSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(1000).default(""),
  icon: z.string().min(1).max(64),
  deadline: timestampSchema.nullable().default(null),
  deadlineAllDay: z.boolean().default(false),
  priority: z.enum(["high", "mid", "low"]).nullable().default(null),
  status: z.enum(["active", "complete"]).default("active"),
  mtime: timestampSchema,
  createdAt: timestampSchema,
  version: versionSchema,
  parentId: idSchema,
  x: gridXSchema,
  y: gridYSchema,
  deletedAt: timestampSchema.nullable().default(null),
  archivedAt: timestampSchema.nullable().default(null),
  pastDeadlineDismissed: z.boolean().default(false),
});

export const createBitSchema = bitSchema.omit({
  id: true,
  mtime: true,
  createdAt: true,
  version: true,
  status: true,
  deletedAt: true,
  archivedAt: true,
  pastDeadlineDismissed: true,
});

export const updateBitSchema = bitSchema
  .omit({
    id: true,
    mtime: true,
    createdAt: true,
    version: true,
    deletedAt: true,
    archivedAt: true,
  })
  .partial();

export type Bit = z.infer<typeof bitSchema>;
export type CreateBit = z.infer<typeof createBitSchema>;
export type UpdateBit = z.infer<typeof updateBitSchema>;

// --- Scratch Breakdown ---

export const scratchBreakdownSchema = z.object({
  id: idSchema,
  scratchBitId: idSchema,
  content: z.string().min(1).max(1000),
  order: z.number().int().min(0).max(INT4_MAX),
  createdAt: timestampSchema,
  consumedAt: timestampSchema.nullable().default(null),
  version: versionSchema,
});

export type ScratchBreakdown = z.infer<typeof scratchBreakdownSchema>;

// --- Staged Candidate ---

export const stagedCandidateSchema = z.object({
  id: idSchema,
  scratchBitId: idSchema,
  sourceBreakdownId: idSchema,
  resultType: z.enum(["node", "bit"]),
  lifecycle: z.literal("staged").default("staged"),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  version: versionSchema,
});

export const createStagedCandidateSchema = stagedCandidateSchema.omit({
  id: true,
  lifecycle: true,
  createdAt: true,
  updatedAt: true,
  version: true,
});

export type StagedCandidate = z.infer<typeof stagedCandidateSchema>;
export type CreateStagedCandidate = z.infer<typeof createStagedCandidateSchema>;

// --- Operation Recovery ---

export const pendingOperationRecoverySchema = z.object({
  operationId: repositoryOperationIdSchema,
  kind: z.literal("archive_scratch"),
  scratchBitId: idSchema,
  expectedVersion: versionSchema,
  startedAt: timestampSchema,
});

export type PendingOperationRecovery = z.infer<typeof pendingOperationRecoverySchema>;

// --- Chunk ---

export const chunkSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(500).default(""),
  time: timestampSchema.nullable().default(null),
  timeAllDay: z.boolean().default(false),
  status: z.enum(["complete", "incomplete"]).default("incomplete"),
  order: z.number().int().min(0).max(INT4_MAX),
  parentId: idSchema,
});

export const createChunkSchema = chunkSchema.omit({
  id: true,
  status: true,
});

export type Chunk = z.infer<typeof chunkSchema>;
export type CreateChunk = z.infer<typeof createChunkSchema>;

/** Where a Chunk goes in its Bit: right after another one, or first with `null` (SCHEMA Hook 3, Phase 71). */
export const chunkPlaceSchema = z.object({ after: idSchema.nullable() }).strict();
export type ChunkPlace = z.infer<typeof chunkPlaceSchema>;
/** Its place by its new date, chosen as the request goes out. `waiting`: Chunks whose own date still waits. */
export const chunkPlaceByDateSchema = z.object({ by: z.literal("date"), waiting: z.array(idSchema).readonly() }).strict();
export type ChunkPlaceByDate = z.infer<typeof chunkPlaceByDateSchema>;

// --- What a deadline takes along (SCHEMA Hook 2, scenario 2) ---

const pullList = <Entry extends z.ZodTypeAny>(entry: Entry) =>
  z
    .array(entry)
    .refine((entries) => new Set(entries.map(({ id }) => (id as string).toLowerCase())).size === entries.length, {
      message: "An id is named twice",
    })
    .optional();
const pulledItemSchema = z.object({ id: idSchema, deadline: timestampSchema, deadlineAllDay: z.boolean() }).strict();
const pulledChunkSchema = z.object({ id: idSchema, time: timestampSchema, timeAllDay: z.boolean() }).strict();

// The shape only: whether an entry still fits the item's deadline is judged by the database, on the
// rows as they are when it writes.
export const pullInBitSchema = z.object({ chunks: pullList(pulledChunkSchema) }).strict();
export const pullInNodeSchema = pullInBitSchema.extend({ nodes: pullList(pulledItemSchema), bits: pullList(pulledItemSchema) }).strict();

/** What a Bit's deadline takes along: its Chunks, each with its new time. */
export type PullInBit = z.infer<typeof pullInBitSchema>;
/** What a Node's deadline takes along: Nodes, Bits and Chunks inside it, each with its new date. */
export type PullInNode = z.infer<typeof pullInNodeSchema>;
