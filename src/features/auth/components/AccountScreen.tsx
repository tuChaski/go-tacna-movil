import { useEffect, useState } from "react";
import { ScreenLayout } from "../../../components/ScreenLayout";
import { AppText } from "../../../components/AppText";
import { ActionButton } from "../../../components/ActionButton";
import { ScreenStateView } from "../../../components/ScreenStateView";
import { SectionCard } from "../../../components/SectionCard";
import UserRound from "lucide-react-native/icons/user-round";
import Bookmark from "lucide-react-native/icons/bookmark";
import BusFront from "lucide-react-native/icons/bus-front";
import LogOut from "lucide-react-native/icons/log-out";
import { endSession, getCachedProfile, loadAccount, useSession } from "../store/session";

/** Carga el perfil al abrir la cuenta y en cada reintento. El desmontaje y el
 * cambio de identidad invalidan respuestas pendientes para proteger los datos. */
function AccountContent({
  onBack,
  onLogin,
  onRegister,
  onFavorites,
  onTrips,
  onEdit,
  onPassword,
  onLogout,
}: {
  onFavorites?: () => void;
  onTrips?: () => void;
  onEdit?: () => void;
  onPassword?: () => void;
  onLogout?: () => void;
  onBack: () => void;
  onLogin: () => void;
  onRegister: () => void;
}) {
  const { role, name, busy, notice } = useSession();
  const [attempt, retry] = useState(0);
  const [profile, setProfile] = useState(getCachedProfile);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;

    if (role)
      void loadAccount().then((result) => {
        if (!active) return;
        if (result.ok) setProfile(result.data.data.data);
        else if (!getCachedProfile()) setError(result.error.message);
      });
    return () => {
      active = false;
    };
  }, [role, name, attempt]);
  return (
    <ScreenLayout title="Mi cuenta" onBack={onBack}>
      {!role ? (
        <SectionCard title="Accede a tu cuenta" icon={UserRound}>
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
        </SectionCard>
      ) : (
        <>
          {error ? (
            <ScreenStateView
              status="error"
              message={error}
              onAction={() => {
                setError("");
                retry((n) => n + 1);
              }}
            />
          ) : profile ? (
            <SectionCard
              title={[profile.nombre, profile.apellido].filter(Boolean).join(" ")}
              icon={UserRound}
              subtitle={profile.rol === "pasajero" ? "Pasajero" : "Conductor"}
            >
              {onEdit && <ActionButton title="Editar perfil" variant="outline" onPress={onEdit} />}
              {onPassword && <ActionButton title="Cambiar contraseña" variant="outline" onPress={onPassword} />}
            </SectionCard>
          ) : (
            <ScreenStateView status="loading" />
          )}
          {role === "pasajero" && onFavorites && (
            <ActionButton
              title="Mis favoritos"
              variant="secondary"
              icon={Bookmark}
              onPress={onFavorites}
            />
          )}
          {role === "pasajero" && onTrips && (
            <ActionButton title="Mis viajes" variant="secondary" icon={BusFront} onPress={onTrips} />
          )}
          <ActionButton
            title="Cerrar sesión"
            variant="text"
            icon={LogOut}
            loading={busy}
            onPress={onLogout ?? (() => void endSession())}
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
