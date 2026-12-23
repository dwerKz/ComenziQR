ALTER TABLE "itemi_comanda" ADD COLUMN "observatii" TEXT;

-- Unește eventualele vizite duplicate deschise (comenzile merg la cea mai nouă)
UPDATE "comenzi" c SET "vizita_id" = x.pastrata
FROM "vizite" v, (SELECT "masa_id", max("id") AS pastrata FROM "vizite" WHERE "status" <> 'INCHISA' GROUP BY "masa_id") x
WHERE c."vizita_id" = v."id" AND v."status" <> 'INCHISA' AND v."masa_id" = x."masa_id" AND v."id" <> x.pastrata;

UPDATE "vizite" v SET "status" = 'INCHISA', "sfarsit_la" = now()
WHERE v."status" <> 'INCHISA' AND EXISTS (SELECT 1 FROM "vizite" n WHERE n."masa_id" = v."masa_id" AND n."status" <> 'INCHISA' AND n."id" > v."id");

CREATE UNIQUE INDEX "vizite_o_singura_deschisa_pe_masa" ON "vizite" ("masa_id") WHERE "status" <> 'INCHISA';
