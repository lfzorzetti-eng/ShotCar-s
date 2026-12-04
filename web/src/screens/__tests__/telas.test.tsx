/** Um render por tela, com o back-end falso. */
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { sessao } from '@/infrastructure';
import { AlbumScreen } from '@/screens/album/AlbumScreen';
import { AlbunsScreen } from '@/screens/albuns/AlbunsScreen';
import { CameraScreen } from '@/screens/camera/CameraScreen';
import { GaragemScreen } from '@/screens/garagem/GaragemScreen';
import { InicioScreen } from '@/screens/inicio/InicioScreen';
import { entrarComoTeste, ligarMock, renderizar } from '@/test-utils/render';

describe('telas', () => {
  beforeEach(async () => {
    await entrarComoTeste();
  });

  it('início mostra a chamada e a tabela de raridade', () => {
    renderizar(<InicioScreen />);
    expect(screen.getByRole('heading', { name: 'Todo carro na rua é uma carta.' })).toBeInTheDocument();
    expect(screen.getByText('Quase impossível')).toBeInTheDocument();
  });

  it('álbuns lista as marcas com progresso', async () => {
    renderizar(<AlbunsScreen />);
    const vw = await screen.findByRole('link', { name: /Volkswagen/ });
    expect(vw).toHaveAttribute('href', '#/album/volkswagen');
    expect(vw).toHaveTextContent(/de \d+ espaços/);
  });

  it('álbum de uma marca mostra capturados e silhuetas', async () => {
    renderizar(<AlbumScreen marca="volkswagen" />);
    expect(await screen.findByRole('heading', { name: 'Volkswagen' })).toBeInTheDocument();
    expect(screen.getByText('Capturado 3 vezes')).toBeInTheDocument();
    expect(screen.getAllByText('???').length).toBeGreaterThan(0);
  });

  it('álbum inexistente mostra o erro', async () => {
    renderizar(<AlbumScreen marca="tesla" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Álbum não encontrado');
  });

  it('garagem agrupa por marca', async () => {
    renderizar(<GaragemScreen />);
    expect(await screen.findByRole('heading', { name: 'Fiat' })).toBeInTheDocument();
    expect(screen.getByText('Toro')).toBeInTheDocument();
  });

  it('câmera sem suporte no navegador explica o que fazer', async () => {
    renderizar(<CameraScreen />);
    expect(await screen.findByRole('heading', { name: 'Câmera indisponível' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Capturar' })).toBeDisabled();
  });
});

describe('login', () => {
  beforeEach(() => ligarMock());

  it('valida antes de mandar e mostra o erro no campo', async () => {
    renderizar(<App />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Criar conta' })[0]);
    const janela = screen.getByRole('dialog', { hidden: true });
    await userEvent.type(within(janela).getByLabelText('E-mail'), 'ana@');
    // O último "Criar conta" da janela é o botão de enviar (o primeiro é a aba).
    await userEvent.click(within(janela).getAllByRole('button', { name: 'Criar conta', hidden: true }).at(-1)!);
    expect(within(janela).getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(within(janela).getByText(/não parece válido/)).toBeInTheDocument();
  });

  it('entrar com a conta de teste leva aos álbuns', async () => {
    renderizar(<App />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Entrar' })[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Entrar com a conta de teste', hidden: true }));
    await waitFor(() => expect(location.hash).toBe('#/albuns'));
    expect(sessao.token()).not.toBeNull();
    expect(await screen.findByRole('heading', { name: 'Álbuns' })).toBeInTheDocument();
  });

  it('rota protegida sem login volta ao início e abre o login', async () => {
    history.replaceState(null, '', '#/garagem');
    renderizar(<App />);
    await waitFor(() => expect(location.hash).toBe('#/'));
    await waitFor(() => expect(screen.getByRole('dialog', { hidden: true }).closest('.auth')).toHaveClass('is-open'));
    // Depois de entrar, volta para onde ia (e não para os álbuns).
    await userEvent.click(screen.getByRole('button', { name: 'Entrar com a conta de teste' }));
    await waitFor(() => expect(location.hash).toBe('#/garagem'));
    expect(await screen.findByRole('heading', { name: 'Garagem' })).toBeInTheDocument();
  });
});

describe('sessão expirada', () => {
  it('401 da API derruba a sessão e volta ao início', async () => {
    ligarMock();
    sessao.entrar('mock.e30.mock'); // token com usuário que não existe
    history.replaceState(null, '', '#/albuns');
    renderizar(<App />);
    await waitFor(() => expect(sessao.token()).toBeNull());
    await waitFor(() => expect(location.hash).toBe('#/'));
    await act(async () => {});
  });
});
