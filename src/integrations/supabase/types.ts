export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      beach_content: {
        Row: {
          bath_exposure: number | null
          bath_shelter: string | null
          beach_id: string
          min_level: string | null
          name: string | null
          needs_review: boolean
          surf_exposure: number | null
          surf_kind: string | null
          updated_at: string
          updated_by: string | null
          warning_en: string | null
          warning_es: string | null
          warning_fr: string | null
          warning_pt: string | null
        }
        ComputedFields: never
        Insert: {
          bath_exposure?: number | null
          bath_shelter?: string | null
          beach_id: string
          min_level?: string | null
          name?: string | null
          needs_review?: boolean
          surf_exposure?: number | null
          surf_kind?: string | null
          updated_at?: string
          updated_by?: string | null
          warning_en?: string | null
          warning_es?: string | null
          warning_fr?: string | null
          warning_pt?: string | null
        }
        Update: {
          bath_exposure?: number | null
          bath_shelter?: string | null
          beach_id?: string
          min_level?: string | null
          name?: string | null
          needs_review?: boolean
          surf_exposure?: number | null
          surf_kind?: string | null
          updated_at?: string
          updated_by?: string | null
          warning_en?: string | null
          warning_es?: string | null
          warning_fr?: string | null
          warning_pt?: string | null
        }
        Relationships: []
      }
      beach_feedback: {
        Row: {
          admin_note: string | null
          bath_correct: boolean | null
          bath_verdict: string | null
          beach_id: string
          beach_name: string
          conditions: Json | null
          contact_email: string | null
          created_at: string
          forecast_date: string
          id: string
          lang: string
          message: string
          mode: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          surf_correct: boolean | null
          surf_verdict: string | null
          user_level: string | null
          when_label: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          bath_correct?: boolean | null
          bath_verdict?: string | null
          beach_id: string
          beach_name: string
          conditions?: Json | null
          contact_email?: string | null
          created_at?: string
          forecast_date: string
          id?: string
          lang: string
          message?: string
          mode: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          surf_correct?: boolean | null
          surf_verdict?: string | null
          user_level?: string | null
          when_label: string
        }
        Update: {
          admin_note?: string | null
          bath_correct?: boolean | null
          bath_verdict?: string | null
          beach_id?: string
          beach_name?: string
          conditions?: Json | null
          contact_email?: string | null
          created_at?: string
          forecast_date?: string
          id?: string
          lang?: string
          message?: string
          mode?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          surf_correct?: boolean | null
          surf_verdict?: string | null
          user_level?: string | null
          when_label?: string
        }
        Relationships: []
      }
      manual_assessments: {
        Row: {
          author_label: string
          bath_state: string | null
          beach_id: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          justification: string | null
          mode: string
          note_en: string | null
          note_es: string | null
          note_fr: string | null
          note_pt: string
          revoked_at: string | null
          starts_at: string
          surf_level: string | null
          surf_rating: string | null
        }
        ComputedFields: never
        Insert: {
          author_label: string
          bath_state?: string | null
          beach_id: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          justification?: string | null
          mode: string
          note_en?: string | null
          note_es?: string | null
          note_fr?: string | null
          note_pt: string
          revoked_at?: string | null
          starts_at: string
          surf_level?: string | null
          surf_rating?: string | null
        }
        Update: {
          author_label?: string
          bath_state?: string | null
          beach_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          justification?: string | null
          mode?: string
          note_en?: string | null
          note_es?: string | null
          note_fr?: string | null
          note_pt?: string
          revoked_at?: string | null
          starts_at?: string
          surf_level?: string | null
          surf_rating?: string | null
        }
        Relationships: []
      }
      partner_inquiries: {
        Row: {
          business_name: string
          category: string
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          category: string
          created_at?: string
          email: string
          id?: string
          message?: string
          name: string
          phone?: string | null
        }
        Update: {
          business_name?: string
          category?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      partners: {
        Row: {
          active: boolean
          beach_id: string | null
          category: string
          created_at: string
          description_en: string | null
          description_pt: string | null
          id: string
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          beach_id?: string | null
          category: string
          created_at?: string
          description_en?: string | null
          description_pt?: string | null
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Update: {
          active?: boolean
          beach_id?: string | null
          category?: string
          created_at?: string
          description_en?: string | null
          description_pt?: string | null
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Relationships: []
      }
      seo_pages: {
        Row: {
          description: string
          lang: string
          page_key: string
          slug: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          description: string
          lang: string
          page_key: string
          slug: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          description?: string
          lang?: string
          page_key?: string
          slug?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          contact_email: string | null
          id: number
          legal_note_en: string | null
          legal_note_pt: string | null
          legal_owner: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          id: number
          legal_note_en?: string | null
          legal_note_pt?: string | null
          legal_owner?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          contact_email?: string | null
          id?: number
          legal_note_en?: string | null
          legal_note_pt?: string | null
          legal_owner?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
