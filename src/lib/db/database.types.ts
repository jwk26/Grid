
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "app": {
          Tables: {
            "accounts": {
                  Row: {
                    "created_at": number,"deletion_requested_at": number | null,"last_visit_at": number,"seeded_at": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at": number,"deletion_requested_at"?: number | null,"last_visit_at": number,"seeded_at"?: number | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: number,"deletion_requested_at"?: number | null,"last_visit_at"?: number,"seeded_at"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"backup_status": {
                  Row: {
                    "failing_since": number | null,"failure_changed_at": number | null,"failure_reason": string | null,"last_backup_now_at": number | null,"last_checked_at": number | null,"last_file_at": number | null,"last_file_bytes": number | null,"last_fingerprint": string | null,"last_finished_at": number | null,"last_result": string | null,"manual_finished_at": number | null,"manual_result": string | null,"manual_run_id": string | null,"restore_id": string | null,"restore_started_at": number | null,"run_started_at": number | null,"stored_bytes": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "failing_since"?: number | null,"failure_changed_at"?: number | null,"failure_reason"?: string | null,"last_backup_now_at"?: number | null,"last_checked_at"?: number | null,"last_file_at"?: number | null,"last_file_bytes"?: number | null,"last_fingerprint"?: string | null,"last_finished_at"?: number | null,"last_result"?: string | null,"manual_finished_at"?: number | null,"manual_result"?: string | null,"manual_run_id"?: string | null,"restore_id"?: string | null,"restore_started_at"?: number | null,"run_started_at"?: number | null,"stored_bytes"?: number,"user_id": string
                  }
                  Update: {
                    "failing_since"?: number | null,"failure_changed_at"?: number | null,"failure_reason"?: string | null,"last_backup_now_at"?: number | null,"last_checked_at"?: number | null,"last_file_at"?: number | null,"last_file_bytes"?: number | null,"last_fingerprint"?: string | null,"last_finished_at"?: number | null,"last_result"?: string | null,"manual_finished_at"?: number | null,"manual_result"?: string | null,"manual_run_id"?: string | null,"restore_id"?: string | null,"restore_started_at"?: number | null,"run_started_at"?: number | null,"stored_bytes"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"bits": {
                  Row: {
                    "archived_at": number | null,"created_at": number,"deadline": number | null,"deadline_all_day": boolean,"deleted_at": number | null,"description": string,"icon": string,"id": string,"mtime": number,"parent_id": string,"past_deadline_dismissed": boolean,"priority": string | null,"status": string,"title": string,"user_id": string,"version": number,"x": number,"y": number
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: number | null,"created_at": number,"deadline"?: number | null,"deadline_all_day"?: boolean,"deleted_at"?: number | null,"description"?: string,"icon": string,"id": string,"mtime": number,"parent_id": string,"past_deadline_dismissed"?: boolean,"priority"?: string | null,"status"?: string,"title": string,"user_id": string,"version"?: number,"x": number,"y": number
                  }
                  Update: {
                    "archived_at"?: number | null,"created_at"?: number,"deadline"?: number | null,"deadline_all_day"?: boolean,"deleted_at"?: number | null,"description"?: string,"icon"?: string,"id"?: string,"mtime"?: number,"parent_id"?: string,"past_deadline_dismissed"?: boolean,"priority"?: string | null,"status"?: string,"title"?: string,"user_id"?: string,"version"?: number,"x"?: number,"y"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "bits_user_id_parent_id_fkey"
      columns: ["user_id","parent_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"chunks": {
                  Row: {
                    "description": string,"id": string,"order": number,"parent_id": string,"status": string,"time": number | null,"time_all_day": boolean,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id": string,"order": number,"parent_id": string,"status"?: string,"time"?: number | null,"time_all_day"?: boolean,"title": string,"user_id": string
                  }
                  Update: {
                    "description"?: string,"id"?: string,"order"?: number,"parent_id"?: string,"status"?: string,"time"?: number | null,"time_all_day"?: boolean,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "chunks_user_id_parent_id_fkey"
      columns: ["user_id","parent_id"]
isOneToOne: false
      referencedRelation: "bits"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"nodes": {
                  Row: {
                    "archived_at": number | null,"color": string,"created_at": number,"deadline": number | null,"deadline_all_day": boolean,"deleted_at": number | null,"favorite_order": number | null,"hidden_from_grid": boolean,"icon": string,"id": string,"level": number,"mtime": number,"parent_id": string | null,"past_deadline_dismissed": boolean,"system_role": string | null,"title": string,"user_id": string,"version": number,"x": number,"y": number
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: number | null,"color": string,"created_at": number,"deadline"?: number | null,"deadline_all_day"?: boolean,"deleted_at"?: number | null,"favorite_order"?: number | null,"hidden_from_grid"?: boolean,"icon": string,"id": string,"level": number,"mtime": number,"parent_id"?: string | null,"past_deadline_dismissed"?: boolean,"system_role"?: string | null,"title": string,"user_id": string,"version"?: number,"x": number,"y": number
                  }
                  Update: {
                    "archived_at"?: number | null,"color"?: string,"created_at"?: number,"deadline"?: number | null,"deadline_all_day"?: boolean,"deleted_at"?: number | null,"favorite_order"?: number | null,"hidden_from_grid"?: boolean,"icon"?: string,"id"?: string,"level"?: number,"mtime"?: number,"parent_id"?: string | null,"past_deadline_dismissed"?: boolean,"system_role"?: string | null,"title"?: string,"user_id"?: string,"version"?: number,"x"?: number,"y"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "nodes_user_id_parent_id_fkey"
      columns: ["user_id","parent_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"restore_staging": {
                  Row: {
                    "created_at": number,"finished_at": number | null,"id": string,"payload": Json | null,"reason": string | null,"result": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at": number,"finished_at"?: number | null,"id": string,"payload"?: Json | null,"reason"?: string | null,"result"?: string | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: number,"finished_at"?: number | null,"id"?: string,"payload"?: Json | null,"reason"?: string | null,"result"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"scratch_breakdowns": {
                  Row: {
                    "consumed_at": number | null,"content": string,"created_at": number,"id": string,"order": number,"scratch_bit_id": string,"user_id": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "consumed_at"?: number | null,"content": string,"created_at": number,"id": string,"order": number,"scratch_bit_id": string,"user_id": string,"version"?: number
                  }
                  Update: {
                    "consumed_at"?: number | null,"content"?: string,"created_at"?: number,"id"?: string,"order"?: number,"scratch_bit_id"?: string,"user_id"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "scratch_breakdowns_user_id_scratch_bit_id_fkey"
      columns: ["user_id","scratch_bit_id"]
isOneToOne: false
      referencedRelation: "bits"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"staged_candidates": {
                  Row: {
                    "created_at": number,"id": string,"lifecycle": string,"result_type": string,"scratch_bit_id": string,"source_breakdown_id": string,"updated_at": number,"user_id": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at": number,"id": string,"lifecycle"?: string,"result_type": string,"scratch_bit_id": string,"source_breakdown_id": string,"updated_at": number,"user_id": string,"version"?: number
                  }
                  Update: {
                    "created_at"?: number,"id"?: string,"lifecycle"?: string,"result_type"?: string,"scratch_bit_id"?: string,"source_breakdown_id"?: string,"updated_at"?: number,"user_id"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "staged_candidates_user_id_scratch_bit_id_fkey"
      columns: ["user_id","scratch_bit_id"]
isOneToOne: false
      referencedRelation: "bits"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "staged_candidates_user_id_scratch_bit_id_source_breakdown__fkey"
      columns: ["user_id","scratch_bit_id","source_breakdown_id"]
isOneToOne: false
      referencedRelation: "scratch_breakdowns"
      referencedColumns: ["user_id","scratch_bit_id","id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            [_ in never]: never
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_breakdown":
{ Args: { "p_breakdown_id": string,"p_content": string,"p_scratch_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"archive_bit":
{ Args: { "p_id": string }; Returns: Json
                           },
"archive_node":
{ Args: { "p_id": string }; Returns: Json
                           },
"archive_scratch":
{ Args: { "p_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"backup_account_check":
{ Args: { "p_user_id": string }; Returns: Json
                           },
"backup_begin":
{ Args: { "p_kind": string,"p_run_id": string,"p_user_id": string }; Returns: Json
                           },
"backup_deletion_done":
{ Args: { "p_user_id": string }; Returns: undefined
                           },
"backup_deletion_failed":
{ Args: { "p_user_id": string }; Returns: undefined
                           },
"backup_due_deletions":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"backup_fingerprint":
{ Args: { "p_user_id": string }; Returns: string
                           },
"backup_finish":
{ Args: { "p_file_at"?: number,"p_file_bytes"?: number,"p_fingerprint"?: string,"p_reason"?: string,"p_result": string,"p_run_token": number,"p_stored_bytes"?: number,"p_user_id": string }; Returns: Json
                           },
"backup_read_status":
{ Args: { "p_restore_id"?: string,"p_run_id"?: string,"p_user_id": string }; Returns: Json
                           },
"backup_summary":
{ Args: { "p_as_of": number,"p_missing": number }; Returns: Json
                           },
"cancel_account_deletion":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"change_staged_type":
{ Args: { "p_candidate_expected_version": number,"p_candidate_id": string,"p_result_type": string,"p_source_expected_version": number,"p_source_id": string }; Returns: Json
                           },
"classify_archive_scratch_recovery":
{ Args: { "p_expected_version": number,"p_scratch_id": string,"p_started_at": number }; Returns: Json
                           },
"cleanup_expired_trash":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"create_bit":
{ Args: { "p_extend_parent"?: boolean,"p_id": string,"p_values": Json }; Returns: Json
                           },
"create_chunk":
{ Args: { "p_id": string,"p_values": Json }; Returns: Json
                           },
"create_node":
{ Args: { "p_extend_parent"?: boolean,"p_id": string,"p_values": Json }; Returns: Json
                           },
"delete_breakdown":
{ Args: { "p_expected_version": number,"p_id": string,"p_scratch_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"delete_chunk":
{ Args: { "p_id": string }; Returns: Json
                           },
"delete_my_account":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"empty_trash":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"ensure_account":
{ Args: { "p_reserved_cells"?: Json }; Returns: Json
                           },
"export_account":
{ Args: { "p_user_id": string }; Returns: Json
                           },
"get_snapshot":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"hard_delete_bit":
{ Args: { "p_id": string }; Returns: Json
                           },
"hard_delete_node":
{ Args: { "p_id": string }; Returns: Json
                           },
"keep_scratch_done":
{ Args: { "p_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"place_direct_breakdown":
{ Args: { "p_expected_ancestor_ids": (string)[],"p_result_id": string,"p_result_type": string,"p_scratch_id": string,"p_source_expected_version": number,"p_source_id": string,"p_target_parent_id": string,"p_title": string,"p_x": number,"p_y": number }; Returns: Json
                           },
"place_staged_candidate":
{ Args: { "p_candidate_expected_version": number,"p_candidate_id": string,"p_expected_ancestor_ids": (string)[],"p_result_id": string,"p_result_type": string,"p_scratch_id": string,"p_source_expected_version": number,"p_source_id": string,"p_target_parent_id": string,"p_title": string,"p_x": number,"p_y": number }; Returns: Json
                           },
"promote_bit_to_node":
{ Args: { "p_id": string,"p_reserved_cells"?: Json }; Returns: Json
                           },
"reconcile_add_breakdown":
{ Args: { "p_breakdown_id": string,"p_content": string,"p_scratch_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"reconcile_delete_breakdown":
{ Args: { "p_expected_version": number,"p_id": string,"p_scratch_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"reconcile_place_direct_breakdown":
{ Args: { "p_expected_ancestor_ids": (string)[],"p_result_id": string,"p_result_type": string,"p_scratch_id": string,"p_source_expected_version": number,"p_source_id": string,"p_target_parent_id": string,"p_title": string,"p_x": number,"p_y": number }; Returns: Json
                           },
"reconcile_place_staged_candidate":
{ Args: { "p_candidate_expected_version": number,"p_candidate_id": string,"p_expected_ancestor_ids": (string)[],"p_result_id": string,"p_result_type": string,"p_scratch_id": string,"p_source_expected_version": number,"p_source_id": string,"p_target_parent_id": string,"p_title": string,"p_x": number,"p_y": number }; Returns: Json
                           },
"reconcile_save_breakdown":
{ Args: { "p_base_content": string,"p_base_order": number,"p_content": string,"p_expected_version": number,"p_id": string,"p_order": number }; Returns: Json
                           },
"reconcile_save_scratch_title":
{ Args: { "p_base_title": string,"p_expected_version": number,"p_scratch_id": string,"p_title": string }; Returns: Json
                           },
"reconcile_stage_candidate":
{ Args: { "p_candidate_id": string,"p_result_type": string,"p_scratch_id": string,"p_source_expected_version": number,"p_source_id": string }; Returns: Json
                           },
"reconcile_trash_scratch":
{ Args: { "p_candidates": Json,"p_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"reconcile_undo_direct_placement":
{ Args: { "p_result": Json,"p_source": Json }; Returns: Json
                           },
"reconcile_undo_staged_placement":
{ Args: { "p_candidate": Json,"p_result": Json,"p_source": Json }; Returns: Json
                           },
"reconcile_unstage_candidate":
{ Args: { "p_candidate_expected_version": number,"p_candidate_id": string,"p_source_expected_version": number,"p_source_id": string }; Returns: Json
                           },
"reopen_scratch":
{ Args: { "p_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"reorder_chunks":
{ Args: { "p_bit_id": string,"p_chunk_ids": (string)[] }; Returns: Json
                           },
"restore_abort":
{ Args: { "p_reason": string,"p_restore_id": string,"p_user_id": string }; Returns: Json
                           },
"restore_account":
{ Args: { "p_expected_fingerprint": string,"p_restore_id": string }; Returns: Json
                           },
"restore_begin":
{ Args: { "p_restore_id": string,"p_user_id": string }; Returns: Json
                           },
"restore_bit":
{ Args: { "p_id": string,"p_reserved_cells"?: Json }; Returns: Json
                           },
"restore_node":
{ Args: { "p_id": string,"p_reserved_cells"?: Json }; Returns: Json
                           },
"restore_stage":
{ Args: { "p_payload": Json,"p_restore_id": string,"p_user_id": string }; Returns: Json
                           },
"save_breakdown":
{ Args: { "p_base_content": string,"p_base_order": number,"p_content": string,"p_expected_version": number,"p_id": string,"p_order": number }; Returns: Json
                           },
"save_scratch_title":
{ Args: { "p_base_title": string,"p_expected_version": number,"p_scratch_id": string,"p_title": string }; Returns: Json
                           },
"set_favorite":
{ Args: { "p_node_id": string,"p_position": number }; Returns: Json
                           },
"soft_delete_bit":
{ Args: { "p_id": string }; Returns: Json
                           },
"soft_delete_node":
{ Args: { "p_id": string }; Returns: Json
                           },
"stage_candidate":
{ Args: { "p_candidate_id": string,"p_result_type": string,"p_scratch_id": string,"p_source_expected_version": number,"p_source_id": string }; Returns: Json
                           },
"trash_scratch":
{ Args: { "p_candidates": Json,"p_expected_version": number,"p_scratch_id": string }; Returns: Json
                           },
"unarchive_bit":
{ Args: { "p_id": string,"p_reserved_cells"?: Json }; Returns: Json
                           },
"unarchive_node":
{ Args: { "p_id": string,"p_reserved_cells"?: Json }; Returns: Json
                           },
"undo_archive_node":
{ Args: { "p_archived_at": number,"p_id": string }; Returns: Json
                           },
"undo_direct_placement":
{ Args: { "p_result": Json,"p_source": Json }; Returns: Json
                           },
"undo_restore":
{ Args: { "p_undo": Json }; Returns: Json
                           },
"undo_staged_placement":
{ Args: { "p_candidate": Json,"p_result": Json,"p_source": Json }; Returns: Json
                           },
"undo_trash_node":
{ Args: { "p_deleted_at": number,"p_id": string }; Returns: Json
                           },
"unstage_candidate":
{ Args: { "p_candidate_expected_version": number,"p_candidate_id": string,"p_source_expected_version": number,"p_source_id": string }; Returns: Json
                           },
"update_bit":
{ Args: { "p_changes": Json,"p_extend_parent"?: boolean,"p_id": string,"p_pull"?: Json }; Returns: Json
                           },
"update_chunk":
{ Args: { "p_changes": Json,"p_extend_parent"?: boolean,"p_id": string,"p_place"?: Json }; Returns: Json
                           },
"update_node":
{ Args: { "p_changes": Json,"p_extend_parent"?: boolean,"p_id": string,"p_pull"?: Json,"p_reserved_cells"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "app": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
