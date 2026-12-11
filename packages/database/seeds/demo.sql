INSERT INTO public.organizations (id,name,public_zone,is_demo) VALUES
('10000000-0000-4000-8000-000000000001','Huellitas del Sur · Demo','Palermo, CABA',true),
('10000000-0000-4000-8000-000000000002','Patitas Unidas · Demo','Villa Crespo, CABA',true)
ON CONFLICT (id) DO NOTHING;

-- Synthetic approximate points, never home addresses. ST_MakePoint uses longitude first.
INSERT INTO public.pet_listings
(id,organization_id,name,species,age_months,size,sex,listing_type,description,public_zone,public_location,photo_key,is_demo) VALUES
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Luna','dog',24,'medium','female','adoption','Ejemplo de adopción. Vacunada y castrada.','Palermo, CABA',ST_SetSRID(ST_MakePoint(-58.422,-34.585),4326)::geography,'images/luna.webp',true),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Milo','cat',8,'small','male','transit','Ejemplo de tránsito temporal con alimento cubierto.','Palermo, CABA',ST_SetSRID(ST_MakePoint(-58.428,-34.588),4326)::geography,'images/milo.webp',true),
('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000002','Rocky','dog',5,'small','male','adoption','Ejemplo de cachorro en adopción.','Villa Crespo, CABA',ST_SetSRID(ST_MakePoint(-58.450,-34.600),4326)::geography,'images/rocky.webp',true)
ON CONFLICT (id) DO NOTHING;
