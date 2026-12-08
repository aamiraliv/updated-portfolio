import { createBrowserRouter } from "react-router-dom";
import { RouterProvider } from "react-router";
import { Layout } from "./page/Layout";
import { Home } from "./page/Home";

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <Layout />,
      children: [{ path: "/", element: <Home /> }],
    },
  ],
  { basename: "/classic" },
);

export default function App() {
  return <RouterProvider router={router} />;
}
