export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string;
          description: string;
          gold_reward: number;
          icon: string;
          name: string;
          order_idx: number;
          slug: string;
          threshold: number;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          category?: string;
          description: string;
          gold_reward?: number;
          icon?: string;
          name: string;
          order_idx?: number;
          slug: string;
          threshold?: number;
          xp_reward?: number;
        };
        Update: {
          category?: string;
          description?: string;
          gold_reward?: number;
          icon?: string;
          name?: string;
          order_idx?: number;
          slug?: string;
          threshold?: number;
          xp_reward?: number;
        };
        Relationships: [];
      };
      attributes: {
        Row: {
          key: string;
          label: string;
          user_id: string;
          value: number;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          label: string;
          user_id: string;
          value?: number;
        };
        Update: {
          key?: string;
          label?: string;
          user_id?: string;
          value?: number;
        };
        Relationships: [];
      };
      boss_attempts: {
        Row: {
          boss_id: string;
          claimed: boolean;
          damage_dealt: number;
          ended_at: string | null;
          hp_remaining: number;
          id: string;
          started_at: string;
          status: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          boss_id: string;
          claimed?: boolean;
          damage_dealt?: number;
          ended_at?: string | null;
          hp_remaining?: number;
          id?: string;
          started_at?: string;
          status?: string;
          user_id: string;
        };
        Update: {
          boss_id?: string;
          claimed?: boolean;
          damage_dealt?: number;
          ended_at?: string | null;
          hp_remaining?: number;
          id?: string;
          started_at?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "boss_attempts_boss_id_fkey";
            columns: ["boss_id"];
            isOneToOne: false;
            referencedRelation: "bosses";
            referencedColumns: ["id"];
          },
        ];
      };
      bosses: {
        Row: {
          art_emoji: string;
          created_at: string;
          gold_reward: number;
          hp: number;
          id: string;
          kingdom: string;
          lore: string | null;
          name: string;
          required_level: number;
          slug: string;
          tier: string;
          time_limit_minutes: number;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          art_emoji?: string;
          created_at?: string;
          gold_reward?: number;
          hp?: number;
          id?: string;
          kingdom: string;
          lore?: string | null;
          name: string;
          required_level?: number;
          slug: string;
          tier?: string;
          time_limit_minutes?: number;
          xp_reward?: number;
        };
        Update: {
          art_emoji?: string;
          created_at?: string;
          gold_reward?: number;
          hp?: number;
          id?: string;
          kingdom?: string;
          lore?: string | null;
          name?: string;
          required_level?: number;
          slug?: string;
          tier?: string;
          time_limit_minutes?: number;
          xp_reward?: number;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          role: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          id?: string;
          role: string;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          role?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      guild_members: {
        Row: {
          guild_id: string;
          joined_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          guild_id: string;
          joined_at?: string;
          user_id: string;
        };
        Update: {
          guild_id?: string;
          joined_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "guild_members_guild_id_fkey";
            columns: ["guild_id"];
            isOneToOne: false;
            referencedRelation: "guild_public_stats";
            referencedColumns: ["guild_id"];
          },
          {
            foreignKeyName: "guild_members_guild_id_fkey";
            columns: ["guild_id"];
            isOneToOne: false;
            referencedRelation: "guilds";
            referencedColumns: ["id"];
          },
        ];
      };
      guilds: {
        Row: {
          created_at: string;
          emblem: string;
          id: string;
          kingdom: string;
          motto: string | null;
          name: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          emblem?: string;
          id?: string;
          kingdom: string;
          motto?: string | null;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          emblem?: string;
          id?: string;
          kingdom?: string;
          motto?: string | null;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      inventory_items: {
        Row: {
          acquired_at: string;
          description: string | null;
          effect_type: string | null;
          effect_value: number | null;
          icon: string;
          id: string;
          is_active: boolean;
          is_boost: boolean;
          name: string;
          rarity: string;
          source_quest_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          acquired_at?: string;
          description?: string | null;
          effect_type?: string | null;
          effect_value?: number | null;
          icon?: string;
          id?: string;
          is_active?: boolean;
          is_boost?: boolean;
          name: string;
          rarity?: string;
          source_quest_id?: string | null;
          user_id: string;
        };
        Update: {
          acquired_at?: string;
          description?: string | null;
          effect_type?: string | null;
          effect_value?: number | null;
          icon?: string;
          id?: string;
          is_active?: boolean;
          is_boost?: boolean;
          name?: string;
          rarity?: string;
          source_quest_id?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      mentor_memories: {
        Row: {
          key_facts: NonNullable<Json>;
          message_count: number;
          summary: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          key_facts?: NonNullable<Json>;
          message_count?: number;
          summary?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          key_facts?: NonNullable<Json>;
          message_count?: number;
          summary?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          body: string | null;
          created_at: string;
          icon: string;
          id: string;
          link: string | null;
          read_at: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          created_at?: string;
          icon?: string;
          id?: string;
          link?: string | null;
          read_at?: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          icon?: string;
          id?: string;
          link?: string | null;
          read_at?: string | null;
          title?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          class_name: string | null;
          created_at: string;
          display_name: string | null;
          dream_job: string | null;
          equipped_title: string | null;
          goal: string | null;
          gold: number;
          id: string;
          last_active_date: string | null;
          level: number;
          locale: string;
          notif_prefs: NonNullable<Json>;
          onboarded: boolean;
          skill_points: number;
          streak: number;
          total_xp: number;
          tour_done: boolean;
          updated_at: string;
          xp: number;
        };
        ComputedFields: never;
        Insert: {
          class_name?: string | null;
          created_at?: string;
          display_name?: string | null;
          dream_job?: string | null;
          equipped_title?: string | null;
          goal?: string | null;
          gold?: number;
          id: string;
          last_active_date?: string | null;
          level?: number;
          locale?: string;
          notif_prefs?: NonNullable<Json>;
          onboarded?: boolean;
          skill_points?: number;
          streak?: number;
          total_xp?: number;
          tour_done?: boolean;
          updated_at?: string;
          xp?: number;
        };
        Update: {
          class_name?: string | null;
          created_at?: string;
          display_name?: string | null;
          dream_job?: string | null;
          equipped_title?: string | null;
          goal?: string | null;
          gold?: number;
          id?: string;
          last_active_date?: string | null;
          level?: number;
          locale?: string;
          notif_prefs?: NonNullable<Json>;
          onboarded?: boolean;
          skill_points?: number;
          streak?: number;
          total_xp?: number;
          tour_done?: boolean;
          updated_at?: string;
          xp?: number;
        };
        Relationships: [];
      };
      quests: {
        Row: {
          chapter_id: string | null;
          completed_at: string | null;
          created_at: string;
          description: string | null;
          due_label: string | null;
          id: string;
          kingdom: string;
          order_idx: number;
          progress: number;
          source: string;
          status: string;
          tier: string;
          title: string;
          user_id: string;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          chapter_id?: string | null;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          due_label?: string | null;
          id?: string;
          kingdom: string;
          order_idx?: number;
          progress?: number;
          source?: string;
          status?: string;
          tier?: string;
          title: string;
          user_id: string;
          xp_reward?: number;
        };
        Update: {
          chapter_id?: string | null;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          due_label?: string | null;
          id?: string;
          kingdom?: string;
          order_idx?: number;
          progress?: number;
          source?: string;
          status?: string;
          tier?: string;
          title?: string;
          user_id?: string;
          xp_reward?: number;
        };
        Relationships: [];
      };
      roadmaps: {
        Row: {
          created_at: string;
          goal: string;
          id: string;
          summary: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          goal: string;
          id?: string;
          summary?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          goal?: string;
          id?: string;
          summary?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      shop_items: {
        Row: {
          active: boolean;
          description: string;
          icon: string;
          kind: string;
          name: string;
          order_idx: number;
          payload: NonNullable<Json>;
          price_gold: number;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          description: string;
          icon?: string;
          kind: string;
          name: string;
          order_idx?: number;
          payload?: NonNullable<Json>;
          price_gold: number;
          slug: string;
        };
        Update: {
          active?: boolean;
          description?: string;
          icon?: string;
          kind?: string;
          name?: string;
          order_idx?: number;
          payload?: NonNullable<Json>;
          price_gold?: number;
          slug?: string;
        };
        Relationships: [];
      };
      story_chapters: {
        Row: {
          boss_id: string | null;
          created_at: string;
          id: string;
          narrative: string;
          order_idx: number;
          status: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          boss_id?: string | null;
          created_at?: string;
          id?: string;
          narrative: string;
          order_idx: number;
          status?: string;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          boss_id?: string | null;
          created_at?: string;
          id?: string;
          narrative?: string;
          order_idx?: number;
          status?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      unlocked_perks: {
        Row: {
          perk_slug: string;
          unlocked_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          perk_slug: string;
          unlocked_at?: string;
          user_id: string;
        };
        Update: {
          perk_slug?: string;
          unlocked_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_achievements: {
        Row: {
          achievement_slug: string;
          id: string;
          unlocked_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          achievement_slug: string;
          id?: string;
          unlocked_at?: string;
          user_id: string;
        };
        Update: {
          achievement_slug?: string;
          id?: string;
          unlocked_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_slug_fkey";
            columns: ["achievement_slug"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["slug"];
          },
        ];
      };
      xp_events: {
        Row: {
          created_at: string;
          gold_delta: number;
          id: string;
          kind: string;
          meta: NonNullable<Json>;
          title: string;
          user_id: string;
          xp_delta: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          gold_delta?: number;
          id?: string;
          kind: string;
          meta?: NonNullable<Json>;
          title: string;
          user_id: string;
          xp_delta?: number;
        };
        Update: {
          created_at?: string;
          gold_delta?: number;
          id?: string;
          kind?: string;
          meta?: NonNullable<Json>;
          title?: string;
          user_id?: string;
          xp_delta?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      guild_public_stats: {
        Row: {
          guild_id: string | null;
          member_count: number | null;
          total_xp: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      leaderboard_global: {
        Row: {
          class_name: string | null;
          display_name: string | null;
          guild_id: string | null;
          id: string | null;
          level: number | null;
          streak: number | null;
          total_xp: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "guild_members_guild_id_fkey";
            columns: ["guild_id"];
            isOneToOne: false;
            referencedRelation: "guild_public_stats";
            referencedColumns: ["guild_id"];
          },
          {
            foreignKeyName: "guild_members_guild_id_fkey";
            columns: ["guild_id"];
            isOneToOne: false;
            referencedRelation: "guilds";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      delete_my_account: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      purchase_shop_item: { Args: { p_slug: string }; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
