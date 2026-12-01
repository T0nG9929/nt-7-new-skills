export type DemoAccountRecord = {
  id: string
  name: string
  email: string
  salt: string
  passwordHash: string
  createdAt: string
}

export type DemoUser = Pick<DemoAccountRecord, 'id' | 'name' | 'email'>
