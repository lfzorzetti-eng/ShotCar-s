/** Rotas finas: só escolhem a tela e o guard. Nada de lógica aqui. */
import { AuthGuard, GuestGuard } from '@/controllers';
import type { Rota } from '@/infrastructure';
import { AlbumScreen } from '@/screens/album/AlbumScreen';
import { AlbunsScreen } from '@/screens/albuns/AlbunsScreen';
import { CameraScreen } from '@/screens/camera/CameraScreen';
import { GaragemScreen } from '@/screens/garagem/GaragemScreen';
import { InicioScreen } from '@/screens/inicio/InicioScreen';

export function TelaDaRota({ rota }: { rota: Rota }) {
  switch (rota.tela) {
    case 'inicio':
      return (
        <GuestGuard>
          <InicioScreen />
        </GuestGuard>
      );
    case 'camera':
      return (
        <AuthGuard>
          <CameraScreen />
        </AuthGuard>
      );
    case 'albuns':
      return (
        <AuthGuard>
          <AlbunsScreen />
        </AuthGuard>
      );
    case 'album':
      return (
        <AuthGuard>
          <AlbumScreen marca={rota.marca} />
        </AuthGuard>
      );
    case 'garagem':
      return (
        <AuthGuard>
          <GaragemScreen />
        </AuthGuard>
      );
  }
}
