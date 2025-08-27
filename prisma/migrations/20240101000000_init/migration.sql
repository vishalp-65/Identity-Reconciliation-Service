-- CreateTable
CREATE TABLE "contacts" (
    "id" SERIAL NOT NULL,
    "phone_number" VARCHAR(20),
    "email" VARCHAR(255),
    "linked_id" INTEGER,
    "link_precedence" VARCHAR(10) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_contacts_email" ON "contacts"("email");

-- CreateIndex
CREATE INDEX "idx_contacts_phone" ON "contacts"("phone_number");

-- CreateIndex
CREATE INDEX "idx_contacts_linked_id" ON "contacts"("linked_id");

-- AddForeignKey
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_linked_id_fkey" FOREIGN KEY ("linked_id") REFERENCES "contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add check constraint for link_precedence
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_link_precedence_check" CHECK ("link_precedence" IN ('primary', 'secondary'));