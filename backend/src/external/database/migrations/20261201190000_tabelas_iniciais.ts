import type { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('usuario', (table) => {
    table.uuid('usuario_id').primary()
    table.string('nome', 120).notNullable()
    table.string('email', 254).notNullable().unique()
    table.string('senha_hash', 255).notNullable()
    table
      .timestamp('criado_em', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('categoria', (table) => {
    table.uuid('categoria_id').primary()
    table
      .uuid('usuario_id')
      .notNullable()
      .references('usuario_id')
      .inTable('usuario')
      .onDelete('CASCADE')
    table.string('nome', 80).notNullable()
    table.string('tipo', 10).notNullable()
    table.string('cor', 7)
    table.integer('ordem').notNullable().defaultTo(0)
    table.boolean('ativa').notNullable().defaultTo(true)
    table
      .timestamp('criado_em', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
    table
      .timestamp('atualizado_em', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
  })
  await knex.raw(
    `ALTER TABLE categoria ADD CONSTRAINT categoria_tipo_check CHECK (tipo IN ('entrada', 'saida'))`,
  )
  await knex.raw(
    `CREATE UNIQUE INDEX categoria_usuario_tipo_nome_unique ON categoria (usuario_id, tipo, lower(nome))`,
  )

  await knex.schema.createTable('lancamento', (table) => {
    table.uuid('lancamento_id').primary()
    table
      .uuid('usuario_id')
      .notNullable()
      .references('usuario_id')
      .inTable('usuario')
      .onDelete('CASCADE')
    table
      .uuid('categoria_id')
      .notNullable()
      .references('categoria_id')
      .inTable('categoria')
      .onDelete('RESTRICT')
    table.date('data').notNullable()
    table.decimal('valor', 14, 2).notNullable()
    table.string('descricao', 200)
    table.uuid('recorrencia_id')
    table.integer('recorrencia_indice')
    table
      .timestamp('criado_em', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
    table
      .timestamp('atualizado_em', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
    table.index(['usuario_id', 'data'])
    table.index(['categoria_id'])
    table.index(['recorrencia_id'])
  })
  await knex.raw(
    `ALTER TABLE lancamento ADD CONSTRAINT lancamento_valor_check CHECK (valor > 0)`,
  )
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('lancamento')
  await knex.schema.dropTableIfExists('categoria')
  await knex.schema.dropTableIfExists('usuario')
}
