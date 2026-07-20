export interface CertificateRow {
  id: string;
  ip_address: string;
  first_name: string;
  last_name: string;
  assigned_quote: string;
  created_at: string;
}

export type Database = {
  public: {
    Tables: {
      certificates: {
        Row: CertificateRow;
        Insert: {
          id?: string;
          ip_address: string;
          first_name: string;
          last_name: string;
          assigned_quote: string;
          created_at?: string;
        };
        Update: Partial<CertificateRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
