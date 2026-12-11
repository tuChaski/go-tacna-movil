import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { RouteSelector } from "../src/features/passenger/components/RouteSelector";

const routes = [1, 2, 3].map((id) => ({
  route: { id, nombre_ruta: `Ruta ${id}` }, label: `Ruta ${id}`, description: "",
}));

test("buscar, seleccionar y limpiar prioriza seleccionadas y luego favoritas", async () => {
  function Selector() {
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    return <RouteSelector routes={routes} selectedIds={selectedIds} favoriteIds={[3]} onSelect={(id) =>
      setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    } />;
  }
  await render(<Selector />);
  const labels = () => screen.getAllByRole("button").map((item) => item.props.accessibilityLabel as string).filter((value) => /^(Seleccionar|Quitar) Ruta/.test(value));
  expect(labels()).toEqual(["Seleccionar Ruta 3", "Seleccionar Ruta 1", "Seleccionar Ruta 2"]);
  await fireEvent.changeText(screen.getByLabelText("Buscar ruta"), "2");
  expect(screen.getByLabelText("Buscar ruta").props.value).toBe("2");
  await fireEvent.press(screen.getByLabelText("Seleccionar Ruta 2"));
  await fireEvent.press(screen.getByLabelText("Limpiar búsqueda"));
  expect(labels()).toEqual(["Quitar Ruta 2", "Seleccionar Ruta 3", "Seleccionar Ruta 1"]);
  await fireEvent.press(screen.getByLabelText("Quitar Ruta 2"));
  expect(labels()).toEqual(["Seleccionar Ruta 3", "Seleccionar Ruta 1", "Seleccionar Ruta 2"]);
  await fireEvent.press(screen.getByLabelText("Seleccionar Ruta 3"));
  expect(labels()[0]).toBe("Quitar Ruta 3");
});

test("la lista compacta mantiene seleccionadas y favoritas arriba sin duplicados", async () => {
  await render(<RouteSelector panel searchText="" routes={routes} selectedIds={[2]} favoriteIds={[3, 2]} onSelect={() => {}} />);
  const labels = screen.getAllByRole("button").map((item) => item.props.accessibilityLabel as string).filter((value) => /^(Seleccionar|Quitar) Ruta/.test(value));
  expect(labels).toEqual(["Quitar Ruta 2, favorita", "Seleccionar Ruta 3, favorita", "Seleccionar Ruta 1"]);
});

test("el panel compacto conserva todas las rutas disponibles", async () => {
  const all = [1, 2, 3, 4, 5].map((id) => ({ route: { id, nombre_ruta: `Ruta ${id}` },
    label: `Ruta ${id}`, description: "" }));
  await render(<RouteSelector panel searchText="" routes={all} selectedIds={[]} onSelect={() => {}} />);
  expect(screen.getAllByRole("button").filter((item) => /Seleccionar Ruta/.test(item.props.accessibilityLabel ?? ""))).toHaveLength(5);
});
