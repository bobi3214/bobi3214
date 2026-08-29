ALTER TABLE "Wishlist" ADD CONSTRAINT "Wishlist_exactly_one_resource_check" CHECK (("listingId" IS NOT NULL)::integer + ("hostId" IS NOT NULL)::integer = 1);
ALTER TABLE "TravelPlanItem" ADD CONSTRAINT "TravelPlanItem_resource_matches_type_check" CHECK (
  ("type" = 'LISTING' AND "listingId" IS NOT NULL AND "hostId" IS NULL AND "destination" IS NULL) OR
  ("type" = 'HOST' AND "hostId" IS NOT NULL AND "listingId" IS NULL AND "destination" IS NULL) OR
  ("type" = 'DESTINATION' AND "destination" IS NOT NULL AND "listingId" IS NULL AND "hostId" IS NULL)
);