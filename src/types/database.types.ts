export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      chores: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          household_id: string
          id: string
          last_reset_at: string | null
          photo_proof_url: string | null
          points_value: number
          recurrence: Database["public"]["Enums"]["chore_recurrence"]
          status: Database["public"]["Enums"]["chore_status"]
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          household_id: string
          id?: string
          last_reset_at?: string | null
          photo_proof_url?: string | null
          points_value: number
          recurrence?: Database["public"]["Enums"]["chore_recurrence"]
          status?: Database["public"]["Enums"]["chore_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          household_id?: string
          id?: string
          last_reset_at?: string | null
          photo_proof_url?: string | null
          points_value?: number
          recurrence?: Database["public"]["Enums"]["chore_recurrence"]
          status?: Database["public"]["Enums"]["chore_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chores_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chores_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chores_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      member_secrets: {
        Row: {
          failed_attempts: number
          internal_email: string
          locked_until: string | null
          member_id: string
          pin_hash: string
          updated_at: string
        }
        Insert: {
          failed_attempts?: number
          internal_email: string
          locked_until?: string | null
          member_id: string
          pin_hash: string
          updated_at?: string
        }
        Update: {
          failed_attempts?: number
          internal_email?: string
          locked_until?: string | null
          member_id?: string
          pin_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_secrets_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          avatar: string
          created_at: string
          household_id: string
          id: string
          is_active: boolean
          name: string
          role: Database["public"]["Enums"]["member_role"]
        }
        Insert: {
          avatar?: string
          created_at?: string
          household_id: string
          id?: string
          is_active?: boolean
          name: string
          role?: Database["public"]["Enums"]["member_role"]
        }
        Update: {
          avatar?: string
          created_at?: string
          household_id?: string
          id?: string
          is_active?: boolean
          name?: string
          role?: Database["public"]["Enums"]["member_role"]
        }
        Relationships: [
          {
            foreignKeyName: "members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      points_ledger: {
        Row: {
          amount: number
          created_at: string
          household_id: string
          id: string
          note: string | null
          source_id: string | null
          source_type: Database["public"]["Enums"]["ledger_source"]
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          household_id: string
          id?: string
          note?: string | null
          source_id?: string | null
          source_type: Database["public"]["Enums"]["ledger_source"]
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          household_id?: string
          id?: string
          note?: string | null
          source_id?: string | null
          source_type?: Database["public"]["Enums"]["ledger_source"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "points_ledger_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "points_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      prizes: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          fulfillment_type: Database["public"]["Enums"]["fulfillment_type"]
          household_id: string
          id: string
          image: string
          is_active: boolean
          point_cost: number
          stock_limit: number | null
          title: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          fulfillment_type?: Database["public"]["Enums"]["fulfillment_type"]
          household_id: string
          id?: string
          image?: string
          is_active?: boolean
          point_cost: number
          stock_limit?: number | null
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          fulfillment_type?: Database["public"]["Enums"]["fulfillment_type"]
          household_id?: string
          id?: string
          image?: string
          is_active?: boolean
          point_cost?: number
          stock_limit?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "prizes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prizes_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      redemptions: {
        Row: {
          created_at: string
          fulfilled_at: string | null
          household_id: string
          id: string
          points_spent: number
          prize_id: string
          status: Database["public"]["Enums"]["redemption_status"]
          user_id: string
        }
        Insert: {
          created_at?: string
          fulfilled_at?: string | null
          household_id: string
          id?: string
          points_spent: number
          prize_id: string
          status?: Database["public"]["Enums"]["redemption_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          fulfilled_at?: string | null
          household_id?: string
          id?: string
          points_spent?: number
          prize_id?: string
          status?: Database["public"]["Enums"]["redemption_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "redemptions_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_prize_id_fkey"
            columns: ["prize_id"]
            isOneToOne: false
            referencedRelation: "prizes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      ledger_entries_labeled: {
        Row: {
          amount: number | null
          created_at: string | null
          household_id: string | null
          id: string | null
          label: string | null
          source_type: Database["public"]["Enums"]["ledger_source"] | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "points_ledger_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "points_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_balances: {
        Row: {
          balance: number | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "points_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      approve_chore: { Args: { chore_id: string }; Returns: undefined }
      current_household: { Args: never; Returns: string }
      hash_pin: { Args: { pin: string }; Returns: string }
      is_admin: { Args: never; Returns: boolean }
      mark_chore_complete: { Args: { chore_id: string }; Returns: undefined }
      redeem_prize: { Args: { prize_id: string }; Returns: undefined }
      reject_chore: { Args: { chore_id: string }; Returns: undefined }
      reset_due_chores: { Args: never; Returns: undefined }
      verify_pin_hash: { Args: { hash: string; pin: string }; Returns: boolean }
    }
    Enums: {
      chore_recurrence: "daily" | "weekly" | "once"
      chore_status: "open" | "pending" | "approved" | "rejected"
      fulfillment_type: "auto" | "manual"
      ledger_source: "chore" | "redemption" | "adjustment"
      member_role: "admin" | "member"
      redemption_status: "requested" | "fulfilled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      chore_recurrence: ["daily", "weekly", "once"],
      chore_status: ["open", "pending", "approved", "rejected"],
      fulfillment_type: ["auto", "manual"],
      ledger_source: ["chore", "redemption", "adjustment"],
      member_role: ["admin", "member"],
      redemption_status: ["requested", "fulfilled"],
    },
  },
} as const

