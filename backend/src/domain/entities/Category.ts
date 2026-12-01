import { DomainError } from '@domain/errors/DomainError.ts'
import { CategoryType, parseCategoryType } from '@domain/values/CategoryType.ts'

/**
 * Categoria de lançamento configurada pelo usuário (as linhas "Tipo / Descrição" da planilha).
 */
export class Category {
  private name!: string
  private type!: CategoryType
  private color!: string | null

  private constructor(
    private categoryId: string,
    private userId: string,
    name: string,
    type: string,
    color: string | null | undefined,
    private sortOrder: number,
    private active: boolean,
  ) {
    this.rename(name)
    this.changeType(type)
    this.changeColor(color)
  }

  static create(params: Category.CreateParams): Category {
    return new Category(
      crypto.randomUUID(),
      params.userId,
      params.name,
      params.type,
      params.color,
      params.sortOrder ?? 0,
      params.active ?? true,
    )
  }

  static restore(params: Category.RestoreParams): Category {
    return new Category(
      params.categoryId,
      params.userId,
      params.name,
      params.type,
      params.color,
      params.sortOrder,
      params.active,
    )
  }

  rename(name: unknown) {
    const value = String(name ?? '').trim()
    if (!value || value.length > 80)
      throw new DomainError('Informe o nome da categoria (até 80 caracteres)')
    this.name = value
  }

  changeType(type: unknown) {
    this.type = parseCategoryType(type)
  }

  changeColor(color: unknown) {
    if (color === null || color === undefined || color === '') {
      this.color = null
      return
    }
    if (typeof color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(color))
      throw new DomainError('Use uma cor no formato #RRGGBB')
    this.color = color.toUpperCase()
  }

  changeSortOrder(sortOrder: unknown) {
    if (!Number.isInteger(sortOrder)) throw new DomainError('Ordem inválida')
    this.sortOrder = sortOrder as number
  }

  activate() {
    this.active = true
  }

  deactivate() {
    this.active = false
  }

  getCategoryId() {
    return this.categoryId
  }

  getUserId() {
    return this.userId
  }

  getName() {
    return this.name
  }

  getType() {
    return this.type
  }

  getColor() {
    return this.color
  }

  getSortOrder() {
    return this.sortOrder
  }

  isActive() {
    return this.active
  }
}

export namespace Category {
  export type CreateParams = {
    userId: string
    name: string
    type: string
    color?: string | null
    sortOrder?: number
    active?: boolean
  }
  export type RestoreParams = {
    categoryId: string
    userId: string
    name: string
    type: CategoryType
    color: string | null
    sortOrder: number
    active: boolean
  }
}
