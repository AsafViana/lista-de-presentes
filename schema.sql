CREATE TABLE IF NOT EXISTS gifts (
  id          SERIAL PRIMARY KEY,
  nome        TEXT NOT NULL,
  comodo      TEXT NOT NULL CHECK (comodo IN ('Cozinha','Sala','Quarto','Banheiro','Lavanderia','Escritório')),
  preco       NUMERIC(10,2),
  descricao   TEXT,
  link_loja   TEXT,
  imagem_url  TEXT,
  status      TEXT NOT NULL DEFAULT 'disponivel' CHECK (status IN ('disponivel','dado')),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);
