import { getCurrentUser } from "@/lib/session";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  return (
    <div className="space-y-5 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">Perfil</h1>
        <p className="mt-1 text-sm text-foreground/65">Datos basicos de la sesion actual.</p>
      </div>
      <Card>
        <CardHeader>
          <h2 className="font-bold">{user?.name}</h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Correo: {user?.email}</p>
          <p>Rol: {user?.role}</p>
          <p>Hogar: {user?.householdId}</p>
        </CardContent>
      </Card>
    </div>
  );
}
