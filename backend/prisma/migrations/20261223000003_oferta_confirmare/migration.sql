ALTER TABLE "produse" ADD COLUMN "pret_oferta" DECIMAL(10,2), ADD COLUMN "oferta_de_la" INTEGER, ADD COLUMN "oferta_pana_la" INTEGER;
ALTER TABLE "vizite" ADD COLUMN "confirmata" BOOLEAN NOT NULL DEFAULT false;
UPDATE "vizite" SET "confirmata" = true;
