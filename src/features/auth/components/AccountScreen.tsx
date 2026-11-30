import { useEffect, useState } from "react";
import { ScreenLayout } from "../../../components/ScreenLayout";
import { AppText } from "../../../components/AppText";
import { ActionButton } from "../../../components/ActionButton";
import { ScreenStateView } from "../../../components/ScreenStateView";
import { endSession, loadAccount, useSession } from "../store/session";

/** Carga el perfil al abrir la cuenta y en cada reintento. El desmontaje y el
 * cambio de identidad invalidan respuestas pendientes para proteger los datos. */
function AccountContent({
  onBack,
  onLogin,
  onRegister,
  onFavorites,
}: {
  onFavorites?: () => void;
  onBack: () => void;
  onLogin: () => void;
  onRegister: () => void;
}) {
  const { role, name, busy, notice } = useSession();
  const [attempt, retry] = useState(0);
  const [profile, setProfile] = useState<{ nombre: string; rol: string }>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;

    if (role)
      void loadAccount().then((result) => {
        if (!active) return;
        if (result.ok) setProfile(result.data.data.data);
        else setError(result.error.message);
      });
    return () => {
      active = false;
    };
  }, [role, name, attempt]);
  return (
    <ScreenLayout onBack={onBack}>
      <AppText variant="title">Mi cuenta</AppText>
      {!role ? (
        <>
          <AppText>
            {notice || "Inicia sesión para consultar tu cuenta."}
          </AppText>
          <ActionButton title="Iniciar sesión" onPress={onLogin} />
          <ActionButton
            title="Crear cuenta de pasajero"
            variant="outline"
            onPress={onRegister}
          />
          <ActionButton
            title="Explorar rutas"
            variant="text"
            onPress={onBack}
          />
        </>
      ) : (
        <>
          {role === "pasajero" && onFavorites && (
            <ActionButton
              title="Mis favoritos"
              variant="secondary"
              onPress={onFavorites}
            />
          )}
          {error ? (
            <ScreenStateView
              status="error"
              message={error}
              onAction={() => {
                setProfile(undefined);
                setError("");
                retry((n) => n + 1);
              }}
            />
          ) : profile ? (
            <>
              <AppText variant="heading">{profile.nombre}</AppText>
              <AppText>
                {profile.rol === "pasajero" ? "Pasajero" : "Conductor"}
              </AppText>
              <ActionButton
                title="Actualizar cuenta"
                variant="outline"
                onPress={() => {
                  setProfile(undefined);
                  setError("");
                  retry((n) => n + 1);
                }}
              />
            </>
          ) : (
            <ScreenStateView status="loading" />
          )}
          <ActionButton
            title="Cerrar sesión"
            loading={busy}
            onPress={() => void endSession()}
          />
        </>
      )}
    </ScreenLayout>
  );
}

/** Reinicia el estado visual cuando cambia la identidad o el acceso. */
export function AccountScreen(
  props: React.ComponentProps<typeof AccountContent>,
) {
  const { role, name } = useSession();
  return <AccountContent key={role + "/" + name} {...props} />;
}
