-- CreateEnum
CREATE TYPE "StatusVizita" AS ENUM ('ACTIVA', 'NOTA_CERUTA', 'INCHISA');

-- CreateEnum
CREATE TYPE "StatusComanda" AS ENUM ('IN_ASTEPTARE', 'IN_PREPARARE', 'GATA', 'SERVITA', 'ANULATA');

-- CreateTable
CREATE TABLE "mese" (
    "id" SERIAL NOT NULL,
    "numar" TEXT NOT NULL,
    "token_qr" TEXT NOT NULL,
    "creat_la" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mese_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vizite" (
    "id" SERIAL NOT NULL,
    "masa_id" INTEGER NOT NULL,
    "inceput_la" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sfarsit_la" TIMESTAMP(3),
    "status" "StatusVizita" NOT NULL DEFAULT 'ACTIVA',
    "nota_ceruta_la" TIMESTAMP(3),
    "metoda_plata" TEXT,

    CONSTRAINT "vizite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorii" (
    "id" SERIAL NOT NULL,
    "nume" TEXT NOT NULL,
    "ordine" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "categorii_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produse" (
    "id" SERIAL NOT NULL,
    "categorie_id" INTEGER NOT NULL,
    "nume" TEXT NOT NULL,
    "descriere" TEXT,
    "pret" DECIMAL(10,2) NOT NULL,
    "imagine_url" TEXT,
    "ingrediente" TEXT,
    "alergeni" TEXT,
    "disponibil" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "produse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comenzi" (
    "id" SERIAL NOT NULL,
    "vizita_id" INTEGER NOT NULL,
    "status" "StatusComanda" NOT NULL DEFAULT 'IN_ASTEPTARE',
    "total" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "creat_la" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comenzi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itemi_comanda" (
    "id" SERIAL NOT NULL,
    "comanda_id" INTEGER NOT NULL,
    "produs_id" INTEGER NOT NULL,
    "cantitate" INTEGER NOT NULL,
    "pret_unitar" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "itemi_comanda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "istoric_status" (
    "id" SERIAL NOT NULL,
    "comanda_id" INTEGER NOT NULL,
    "status_vechi" TEXT,
    "status_nou" TEXT NOT NULL,
    "schimbat_la" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "istoric_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "utilizatori" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "parola_hash" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'admin',
    "creat_la" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "utilizatori_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mese_token_qr_key" ON "mese"("token_qr");

-- CreateIndex
CREATE UNIQUE INDEX "utilizatori_email_key" ON "utilizatori"("email");

-- AddForeignKey
ALTER TABLE "vizite" ADD CONSTRAINT "vizite_masa_id_fkey" FOREIGN KEY ("masa_id") REFERENCES "mese"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produse" ADD CONSTRAINT "produse_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "categorii"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comenzi" ADD CONSTRAINT "comenzi_vizita_id_fkey" FOREIGN KEY ("vizita_id") REFERENCES "vizite"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itemi_comanda" ADD CONSTRAINT "itemi_comanda_comanda_id_fkey" FOREIGN KEY ("comanda_id") REFERENCES "comenzi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itemi_comanda" ADD CONSTRAINT "itemi_comanda_produs_id_fkey" FOREIGN KEY ("produs_id") REFERENCES "produse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "istoric_status" ADD CONSTRAINT "istoric_status_comanda_id_fkey" FOREIGN KEY ("comanda_id") REFERENCES "comenzi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
