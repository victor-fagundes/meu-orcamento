CREATE TABLE "planos" (
	"item_id" text NOT NULL,
	"ano" integer NOT NULL,
	"valores_json" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "planos_item_id_ano_pk" PRIMARY KEY("item_id","ano"),
	CONSTRAINT "planos_ano_check" CHECK ("planos"."ano" between 2000 and 2099)
);
--> statement-breakpoint
ALTER TABLE "planos" ADD CONSTRAINT "planos_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
-- Conversão (059, R3): o plano sem ano vira o de 2026 e o de cada ano anterior, desde o primeiro com
-- lançamento na conta. Item já convertido não é tocado: rodar de novo não muda nada.
INSERT INTO "planos" ("item_id", "ano", "valores_json")
SELECT i."id", a."ano", i."plano_centavos_json"
FROM "itens" AS i
LEFT JOIN (
  SELECT "orcamento_id", min(left("competencia", 4)::integer) AS "ano"
  FROM "lancamentos"
  WHERE "competencia" ~ '^20[0-9]{2}-[0-9]{2}$'
  GROUP BY "orcamento_id"
) AS primeiro ON primeiro."orcamento_id" = i."orcamento_id"
CROSS JOIN LATERAL generate_series(least(coalesce(primeiro."ano", 2026), 2026), 2026) AS a("ano")
WHERE i."plano_centavos_json" ~ '[1-9]'
  AND NOT EXISTS (SELECT 1 FROM "planos" AS p WHERE p."item_id" = i."id")
ON CONFLICT DO NOTHING;
