CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  public_zone text NOT NULL CHECK (length(btrim(public_zone)) BETWEEN 1 AND 120),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.pet_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
  species text NOT NULL CHECK (species IN ('dog','cat','other')),
  age_months integer NOT NULL CHECK (age_months BETWEEN 0 AND 1200),
  size text NOT NULL CHECK (size IN ('small','medium','large')),
  sex text NOT NULL CHECK (sex IN ('female','male','unknown')),
  listing_type text NOT NULL CHECK (listing_type IN ('adoption','transit','lost','found')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','reserved','adopted','paused','resolved')),
  description text NOT NULL CHECK (length(btrim(description)) BETWEEN 1 AND 2000),
  public_zone text NOT NULL CHECK (length(btrim(public_zone)) BETWEEN 1 AND 120),
  public_location geography(Point,4326) NOT NULL,
  photo_key text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pet_listings_organization_idx ON public.pet_listings(organization_id);
CREATE INDEX pet_listings_active_location_idx ON public.pet_listings USING gist(public_location) WHERE status='active';
CREATE INDEX pet_listings_active_filters_idx ON public.pet_listings(listing_type,species) WHERE status='active';

CREATE FUNCTION public.set_listing_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at=clock_timestamp(); RETURN NEW; END;
$$;
CREATE TRIGGER pet_listings_updated_at BEFORE UPDATE ON public.pet_listings
FOR EACH ROW EXECUTE FUNCTION public.set_listing_updated_at();

GRANT USAGE ON SCHEMA public TO huellia_app;
GRANT SELECT ON public.organizations, public.pet_listings TO huellia_app;
