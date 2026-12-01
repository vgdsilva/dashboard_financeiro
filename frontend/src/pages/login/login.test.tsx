import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import LoginPage from './page'

const server = setupServer(
  http.post('*/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { senha: string }
    if (body.senha !== 'certa-123')
      return HttpResponse.json({ code: 'UNAUTHORIZED_ERROR', message: 'E-mail ou senha inválidos' }, { status: 401 })
    return HttpResponse.json({
      token: 'a.eyJleHAiOjk5OTk5OTk5OTl9.c',
      expiraEm: '',
      usuario: { id: '1', nome: 'Ana', email: 'a@b.com' },
    })
  }),
)

beforeAll(() => server.listen())
afterEach(() => {
  server.resetHandlers()
  localStorage.clear()
})
afterAll(() => server.close())

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/entrar']}>
      <Routes>
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/" element={<p>Página inicial</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

it('mostra o erro da API quando a senha está errada', async () => {
  renderLogin()
  await userEvent.type(screen.getByLabelText('E-mail'), 'a@b.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'errada')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
  expect(await screen.findByText('E-mail ou senha inválidos')).toBeInTheDocument()
})

it('guarda o token e vai para a página inicial', async () => {
  renderLogin()
  await userEvent.type(screen.getByLabelText('E-mail'), 'a@b.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'certa-123')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
  expect(await screen.findByText('Página inicial')).toBeInTheDocument()
  expect(localStorage.getItem('token')).toContain('eyJ')
})
