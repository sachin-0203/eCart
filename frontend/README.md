# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Product administration

Open `/admin/products` to manage the catalog. The admin pages use the Django
REST Framework product endpoints at `/api/products/` for listing, creating,
updating, and deleting products.

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to
`frontend/.env.local`. Set your private credentials, then keep the development
or production values active in each file by commenting out the other block.
The backend's `DEBUG` and `DATABASE_URL` must match; `DEBUG=True` uses local
media storage, while `DEBUG=False` uses the configured `CLOUDINARY_URL`.
Set `CORS_ALLOWED_ORIGINS` to the frontend origin for the selected environment.
After changing `VITE_BACKEND_URL`, restart Vite; use the production backend URL
when building the frontend for deployment.

Install `backend/requirements.txt` before starting Django.

Product fields in the form follow the backend `Product` model. Image uploads
are not included because the product API serializer does not expose product
images.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
