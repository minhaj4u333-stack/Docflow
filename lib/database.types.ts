export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type OrganizationRole = 'owner' | 'admin' | 'accountant' | 'viewer';

export interface Database {
  public: {
    Tables: {
      organizations: Table<
        {
          id: string;
          name: string;
          slug: string;
          settings: Json;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          name: string;
          slug: string;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        }
      >;
      profiles: Table<
        {
          id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          active_organization_id: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          full_name?: string;
          email?: string;
          avatar_url?: string | null;
          active_organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      organization_members: Table<
        {
          organization_id: string;
          user_id: string;
          role: OrganizationRole;
          created_at: string;
          updated_at: string;
        },
        {
          organization_id: string;
          user_id: string;
          role?: OrganizationRole;
          created_at?: string;
          updated_at?: string;
        }
      >;
      clients: Table<
        {
          id: string;
          organization_id: string;
          name: string;
          email: string;
          company: string;
          phone: string;
          business_type: string;
          industry: string | null;
          tax_id: string | null;
          status: string;
          assigned_to: string | null;
          accounting_period: string | null;
          fiscal_year_end: string | null;
          notes: string;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          organization_id: string;
          name: string;
          email: string;
          company: string;
          phone?: string;
          business_type?: string;
          industry?: string | null;
          tax_id?: string | null;
          status?: string;
          assigned_to?: string | null;
          accounting_period?: string | null;
          fiscal_year_end?: string | null;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        }
      >;
      organization_invitations: Table<
        {
          id: string;
          organization_id: string;
          email: string;
          role: OrganizationRole;
          token_hash: string;
          status: 'pending' | 'accepted' | 'revoked' | 'expired';
          invited_by: string;
          expires_at: string;
          accepted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        Record<string, never>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      create_organization: {
        Args: { org_name: string; org_slug: string };
        Returns: string;
      };
      create_org_invitation: {
        Args: {
          target_org: string;
          invite_email: string;
          invite_role: OrganizationRole;
          raw_token: string;
        };
        Returns: Array<{ invitation_id: string; expires_at: string }>;
      };
      accept_org_invitation: {
        Args: { raw_token: string };
        Returns: string;
      };
      update_org_member_role: {
        Args: {
          target_org: string;
          target_user: string;
          target_role: OrganizationRole;
        };
        Returns: undefined;
      };
    };
    Enums: {
      organization_role: OrganizationRole;
      document_status: 'pending' | 'uploaded' | 'approved' | 'rejected';
      request_status: 'draft' | 'pending' | 'partially_complete' | 'completed' | 'overdue';
      invitation_status: 'pending' | 'accepted' | 'revoked' | 'expired';
    };
    CompositeTypes: Record<string, never>;
  };
}
