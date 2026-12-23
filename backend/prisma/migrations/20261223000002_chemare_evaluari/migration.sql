ALTER TABLE "vizite" ADD COLUMN "chemat_la" TIMESTAMP(3);
CREATE TABLE "evaluari" ("id" SERIAL PRIMARY KEY, "vizita_id" INTEGER NOT NULL, "produs_id" INTEGER NOT NULL, "nota" INTEGER NOT NULL);
CREATE UNIQUE INDEX "evaluari_vizita_id_produs_id_key" ON "evaluari" ("vizita_id", "produs_id");
