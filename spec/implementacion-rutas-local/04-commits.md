# Commits y push

No se hizo ningún commit ni push. Son tres repositorios.

## Backend (`go-tacna-backend`, rama `feature/rutas-reales-tacna-flota`)
```bash
cd go-tacna-backend
git add gotacna-backend-core/routes/console.php gotacna-backend-core/database/data/flota-rutas-tacna.json gotacna-backend-core/tests/Feature/CargarFlotaTacnaTest.php
git commit -m "feat(backend): agrega comando flota:cargar-tacna con 32 rutas reales, empresas, micros y conductores de prueba"
git push -u origin feature/rutas-reales-tacna-flota
```

## Documentación (`go-tacna-movil`, rama `feature/movil-mejoras-busqueda-planificador-mapa`)
Esta rama tiene también el trabajo anterior del planificador (ver `spec/mejoras-busqueda-planificador-mapa/informe.md`). El `.dump` queda excluido por el `.gitignore` de la carpeta.
```bash
cd go-tacna-movil
git add spec/implementacion-rutas-local
git commit -m "docs(movil): documenta la carga local de rutas, flota y credenciales de prueba"
git push
```

## Infraestructura
Sin cambios que subir (el `.env` no se versiona).
