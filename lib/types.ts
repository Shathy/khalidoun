export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PublishStatus = "draft" | "review" | "published" | "archived" | (string & {});
export type MediaKind = "image" | "video" | "external_link" | "article";
export type ContributionStatus = "new" | "reviewing" | "accepted" | "rejected" | (string & {});
export type UserRole = "viewer" | "editor" | "admin" | (string & {});

export type Martyr = {
  id: number;
  slug: string;
  full_name: string;
  nickname: string | null;
  family_name: string | null;
  family_id: number | null;

  sub_district_id: number | null;
  birth_village: string | null;
  birth_governorate: string | null;
  birth_district: string | null;
  birth_sub_district: string | null;

  death_governorate: string | null;
  death_district: string | null;
  front: string | null;
  site: string | null;
  military_unit: string | null;
  military_rank: string | null;

  birth_date: string | null;
  death_date: string | null;
  death_date_hijri: string | null;
  birth_month_day: string | null;
  death_month_day: string | null;
  death_year: number | null;

  biography: string | null;
  bio_upbringing: string | null;
  bio_education: string | null;
  bio_personal: string | null;
  bio_military: string | null;
  bio_martyrdom: string | null;
  last_words: string | null;

  marital_status: string | null;
  children_count: number | null;
  education_level: string | null;
  occupation: string | null;

  main_image: string | null;
  main_image_file_id: string | null;
  main_image_blur: string | null;

  status: PublishStatus;
  is_featured: boolean | null;
  candles_count: number;
  views_count: number;
  shares_count: number | null;
  source_ref: string | null;
  verified_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  search_doc: string | null;
};

export type GalleryItem = {
  id: number;
  martyr_id: number;
  media_type: MediaKind;
  file_path: string;
  file_id: string | null;
  thumbnail?: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
};

export type Testimonial = {
  id: number;
  martyr_id: number;
  author_name: string;
  relation: string | null;
  content: string;
  is_approved: boolean;
  reviewed_by: string | null;
  reviewed_at: string | null;
  ip_hash: string | null;
  created_at: string;
};

export type Contribution = {
  id: number;
  martyr_name: string;
  family_name: string | null;
  governorate: string | null;
  district: string | null;
  death_date: string | null;
  front: string | null;
  details: string | null;
  image_url: string | null;
  image_file_id: string | null;
  sender_name: string;
  sender_phone: string | null;
  relation: string | null;
  status: ContributionStatus;
  admin_note: string | null;
  linked_martyr_id: number | null;
  ip_hash: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  role: UserRole;
  name: string | null;
};

export type Family = {
  id: number;
  name: string;
  name_norm: string | null;
  aliases: string[] | null;
  martyrs_count: number;
  created_at?: string | null;
};

export type Governorate = {
  id: number;
  name: string;
  name_norm?: string | null;
  code?: string | null;
  lat?: number | null;
  lng?: number | null;
  sort_order?: number | null;
};

export type District = {
  id: number;
  governorate_id: number;
  name: string;
  name_norm?: string | null;
};

export type SubDistrict = {
  id: number;
  district_id: number;
  name: string;
  name_norm?: string | null;
};

export type Front = {
  id: number;
  name: string;
  name_norm?: string | null;
  description?: string | null;
};

export type FrontSite = {
  id: number;
  front_id: number;
  name: string;
};

export type MilitaryUnit = {
  id: number;
  name: string;
  name_norm?: string | null;
  parent_id?: number | null;
};

export type Candle = {
  id: number;
  martyr_id: number;
  ip_hash: string;
  day_bucket: string;
  created_at: string | null;
};

export type PageView = {
  martyr_id: number;
  ip_hash: string;
  day_bucket: string;
};

export type AuditEntry = {
  id: number;
  table_name: string;
  record_id: string;
  action: string;
  actor: string | null;
  old_status: string | null;
  new_status: string | null;
  changed: string[] | null;
  created_at: string;
};

/* ═══════════ مخرجات دوال RPC ═══════════ */

export type SearchRow = {
  id: number;
  slug: string;
  full_name: string;
  family_name: string | null;
  birth_governorate: string | null;
  birth_district: string | null;
  birth_sub_district: string | null;
  front: string | null;
  military_unit: string | null;
  death_date: string | null;
  main_image: string | null;
  candles_count: number;
  rank: number;
  total: number;
};

export type NameValue = {
  name: string;
  value: number;
};

export type Facets = {
  govs: NameValue[];
  fronts: NameValue[];
  units: NameValue[];
  years: NameValue[];
};

export type StatsOverview = {
  total: number;
  governorates: number;
  districts: number;
  sub_districts: number;
  families: number;
  fronts: number;
  units: number;
  candles: number;
  by_gov: NameValue[];
  by_front: NameValue[];
  by_year: NameValue[];
};

export type FamilyProfile = {
  name: string;
  total: number;
  geo: NameValue[];
  years: NameValue[];
  fronts: NameValue[];
  units: NameValue[];
  martyrs: Pick<Martyr, "id" | "slug" | "full_name" | "main_image" | "death_date">[];
};

export type OnThisDayRow = {
  id: number;
  slug: string;
  full_name: string;
  main_image: string;
  event_type: "استشهاد" | "ميلاد";
  event_date: string;
  years_ago: number;
};

export type CandleResult =
  | { ok: true; count: number }
  | { ok: false; reason: "rate_limited" | "already_today" | "not_found"; count?: number };

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: string };

/* ═══════════ عقد قاعدة البيانات ═══════════ */

type Row<T extends Record<string, unknown>> = {
  Row: T;
  Insert: { [K in keyof T]?: T[K] | null };
  Update: { [K in keyof T]?: T[K] | null };
  Relationships: [];
};

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  public: {
    Tables: {
      martyrs: Row<Martyr>;
      martyr_gallery: {
        Row: GalleryItem;
        Insert: { [K in keyof GalleryItem]?: GalleryItem[K] | null };
        Update: { [K in keyof GalleryItem]?: GalleryItem[K] | null };
        Relationships: [
          {
            foreignKeyName: "martyr_gallery_martyr_id_fkey";
            columns: ["martyr_id"];
            isOneToOne: false;
            referencedRelation: "martyrs";
            referencedColumns: ["id"];
          },
        ];
      };
      martyr_testimonials: {
        Row: Testimonial;
        Insert: { [K in keyof Testimonial]?: Testimonial[K] | null };
        Update: { [K in keyof Testimonial]?: Testimonial[K] | null };
        Relationships: [
          {
            foreignKeyName: "martyr_testimonials_martyr_id_fkey";
            columns: ["martyr_id"];
            isOneToOne: false;
            referencedRelation: "martyrs";
            referencedColumns: ["id"];
          },
        ];
      };
      contributions: Row<Contribution>;
      families: Row<Family>;
      governorates: Row<Governorate>;
      districts: Row<District>;
      sub_districts: Row<SubDistrict>;
      fronts: Row<Front>;
      front_sites: Row<FrontSite>;
      military_units: Row<MilitaryUnit>;
      candles: Row<Candle>;
      page_views: Row<PageView>;
      profiles: Row<Profile>;
      audit_log: Row<AuditEntry>;
      [key: string]: {
        Row: Record<string, any>;
        Insert: Record<string, any>;
        Update: Record<string, any>;
        Relationships: any[];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      search_martyrs: {
        Args: {
          q?: string | null;
          p_gov?: string | null;
          p_front?: string | null;
          p_unit?: string | null;
          p_family?: string | null;
          p_year?: number | null;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: SearchRow[];
      };
      martyr_facets: { Args: Record<string, never>; Returns: Facets };
      stats_overview: { Args: Record<string, never>; Returns: StatsOverview };
      martyr_of_the_day: { Args: Record<string, never>; Returns: Martyr[] };
      on_this_day: { Args: Record<string, never>; Returns: OnThisDayRow[] };
      family_cloud: { Args: { p_limit?: number }; Returns: NameValue[] };
      family_profile: { Args: { p_name: string }; Returns: FamilyProfile };
      stats_drilldown: { Args: { level: string; parent?: string | null }; Returns: NameValue[] };
      published_slugs: {
        Args: Record<string, never>;
        Returns: { slug: string; updated_at: string }[];
      };
      light_candle: {
        Args: { p_martyr_id: number; p_ip_hash: string };
        Returns: CandleResult;
      };
      increment_views: {
        Args: { p_slug: string; p_ip_hash?: string | null };
        Returns: number;
      };
      submit_testimonial: {
        Args: {
          p_martyr_id: number;
          p_author: string;
          p_relation: string | null;
          p_content: string;
          p_ip_hash: string;
        };
        Returns: SubmitResult;
      };
      submit_contribution: {
        Args: { payload: Record<string, unknown>; p_ip_hash: string };
        Returns: SubmitResult;
      };
      is_admin: { Args: Record<string, never>; Returns: boolean };
      is_staff: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: {
      publish_status: PublishStatus;
      media_kind: MediaKind;
      contribution_status: ContributionStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

/** نوع صفحة الشهيد مع علاقاتها */
export type MartyrFull = Martyr & {
  martyr_gallery: GalleryItem[];
  martyr_testimonials: Testimonial[];
};
