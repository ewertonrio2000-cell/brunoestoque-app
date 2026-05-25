/**
 * Tipos do banco Supabase.
 *
 * ATENCAO: este arquivo é uma versão escrita à mão alinhada com as migrations.
 * Quando você linkar um projeto Supabase real, regere com:
 *   npm run db:types         (projeto remoto linkado)
 *   npm run db:types:local   (Supabase local em Docker)
 *
 * Manter sincronizado com supabase/migrations/*.sql.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = "owner" | "staff" | "viewer"
export type ProductSource = "own" | "partner"
export type MovementType =
  | "entrada"
  | "venda"
  | "ajuste"
  | "perda"
  | "devolucao"
export type SaleChannel = "proprio" | "parceiro"
export type PaymentMethod =
  | "dinheiro"
  | "pix"
  | "credito"
  | "debito"
  | "outros"
export type SaleStatus = "concluida" | "cancelada" | "devolvida"
export type PayoutStatus = "pendente" | "pago" | "cancelado"
export type WhatsappStatus = "enviado" | "falhou" | "reenviado" | "pendente"

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string
          role: UserRole
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          email: string
          role?: UserRole
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string
          role?: UserRole
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          id: string
          name: string
          contact_name: string | null
          whatsapp_phone: string | null
          email: string | null
          notes: string | null
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          contact_name?: string | null
          whatsapp_phone?: string | null
          email?: string | null
          notes?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          contact_name?: string | null
          whatsapp_phone?: string | null
          email?: string | null
          notes?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          id: string
          sku: string
          name: string
          description: string | null
          category: string | null
          unit: string
          source: ProductSource
          partner_id: string | null
          group_id: string
          cost: number
          partner_profit: number
          my_profit: number
          sale_price: number
          min_stock: number
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sku: string
          name: string
          description?: string | null
          category?: string | null
          unit?: string
          source: ProductSource
          partner_id?: string | null
          group_id?: string
          cost?: number
          partner_profit?: number
          my_profit?: number
          min_stock?: number
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sku?: string
          name?: string
          description?: string | null
          category?: string | null
          unit?: string
          source?: ProductSource
          partner_id?: string | null
          group_id?: string
          cost?: number
          partner_profit?: number
          my_profit?: number
          min_stock?: number
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_partner_id_fkey"
            columns: ["partner_id"]
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory: {
        Row: {
          id: string
          product_id: string
          quantity: number
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          quantity?: number
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          id: string
          product_id: string
          type: MovementType
          quantity: number
          reason: string | null
          reference_id: string | null
          reference_table: string | null
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          type: MovementType
          quantity: number
          reason?: string | null
          reference_id?: string | null
          reference_table?: string | null
          user_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          type?: MovementType
          quantity?: number
          reason?: string | null
          reference_id?: string | null
          reference_table?: string | null
          user_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      sales: {
        Row: {
          id: string
          sale_number: number
          channel: SaleChannel
          partner_id: string | null
          customer_name: string | null
          payment_method: PaymentMethod
          subtotal: number
          discount: number
          total: number
          notes: string | null
          status: SaleStatus
          user_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sale_number?: number
          channel: SaleChannel
          partner_id?: string | null
          customer_name?: string | null
          payment_method: PaymentMethod
          subtotal: number
          discount?: number
          total: number
          notes?: string | null
          status?: SaleStatus
          user_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sale_number?: number
          channel?: SaleChannel
          partner_id?: string | null
          customer_name?: string | null
          payment_method?: PaymentMethod
          subtotal?: number
          discount?: number
          total?: number
          notes?: string | null
          status?: SaleStatus
          user_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_partner_id_fkey"
            columns: ["partner_id"]
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          id: string
          sale_id: string
          product_id: string
          quantity: number
          unit_cost: number
          unit_partner_profit: number
          unit_my_profit: number
          unit_price: number
          line_total: number
          created_at: string
        }
        Insert: {
          id?: string
          sale_id: string
          product_id: string
          quantity: number
          unit_cost: number
          unit_partner_profit?: number
          unit_my_profit?: number
          unit_price: number
          line_total: number
          created_at?: string
        }
        Update: {
          id?: string
          sale_id?: string
          product_id?: string
          quantity?: number
          unit_cost?: number
          unit_partner_profit?: number
          unit_my_profit?: number
          unit_price?: number
          line_total?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_payouts: {
        Row: {
          id: string
          partner_id: string
          sale_id: string
          amount_due: number
          status: PayoutStatus
          paid_at: string | null
          paid_by: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          partner_id: string
          sale_id: string
          amount_due: number
          status?: PayoutStatus
          paid_at?: string | null
          paid_by?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          partner_id?: string
          sale_id?: string
          amount_due?: number
          status?: PayoutStatus
          paid_at?: string | null
          paid_by?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_payouts_partner_id_fkey"
            columns: ["partner_id"]
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_payouts_sale_id_fkey"
            columns: ["sale_id"]
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_notifications: {
        Row: {
          id: string
          partner_id: string
          sale_id: string | null
          phone: string
          message: string
          status: WhatsappStatus
          attempt_count: number
          provider: string | null
          provider_message_id: string | null
          provider_response: Json | null
          error_message: string | null
          sent_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          partner_id: string
          sale_id?: string | null
          phone: string
          message: string
          status?: WhatsappStatus
          attempt_count?: number
          provider?: string | null
          provider_message_id?: string | null
          provider_response?: Json | null
          error_message?: string | null
          sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          partner_id?: string
          sale_id?: string | null
          phone?: string
          message?: string
          status?: WhatsappStatus
          attempt_count?: number
          provider?: string | null
          provider_message_id?: string | null
          provider_response?: Json | null
          error_message?: string | null
          sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_notifications_partner_id_fkey"
            columns: ["partner_id"]
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_notifications_sale_id_fkey"
            columns: ["sale_id"]
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          id: number
          whatsapp_template_sale: string
          whatsapp_template_return: string
          business_name: string
          business_phone: string | null
          business_address: string | null
          receipt_footer: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: number
          whatsapp_template_sale?: string
          whatsapp_template_return?: string
          business_name?: string
          business_phone?: string | null
          business_address?: string | null
          receipt_footer?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: number
          whatsapp_template_sale?: string
          whatsapp_template_return?: string
          business_name?: string
          business_phone?: string | null
          business_address?: string | null
          receipt_footer?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          before_data: Json | null
          after_data: Json | null
          metadata: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          before_data?: Json | null
          after_data?: Json | null
          metadata?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          entity_type?: string
          entity_id?: string | null
          before_data?: Json | null
          after_data?: Json | null
          metadata?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_sale: {
        Args: {
          p_channel: SaleChannel
          p_partner_id: string | null
          p_customer_name: string | null
          p_payment_method: PaymentMethod
          p_discount: number
          p_notes: string | null
          p_items: Json
        }
        Returns: {
          sale_id: string
          sale_number: number
          payout_id: string | null
          notification_id: string | null
        }[]
      }
      revert_sale: {
        Args: {
          p_sale_id: string
          p_reason: string
          p_as_cancellation?: boolean
        }
        Returns: { notification_id: string | null }[]
      }
      adjust_stock: {
        Args: {
          p_product_id: string
          p_delta: number
          p_type: MovementType
          p_reason: string | null
        }
        Returns: undefined
      }
      mark_payout_paid: {
        Args: { p_payout_id: string; p_notes?: string | null }
        Returns: undefined
      }
      has_role: { Args: { roles: UserRole[] }; Returns: boolean }
      is_owner: { Args: Record<string, never>; Returns: boolean }
      is_staff_or_owner: { Args: Record<string, never>; Returns: boolean }
      can_read: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: {
      user_role: UserRole
      product_source: ProductSource
      movement_type: MovementType
      sale_channel: SaleChannel
      payment_method: PaymentMethod
      sale_status: SaleStatus
      payout_status: PayoutStatus
      whatsapp_status: WhatsappStatus
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Aliases convenientes
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"]
export type Inserts<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"]
export type Updates<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"]
